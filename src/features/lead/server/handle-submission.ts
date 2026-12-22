import "server-only";
import { HONEYPOT_FIELD, LIMITS } from "@/features/contact-form/limits";
import type { SiteLocale } from "@/i18n/locale";
import { notifyAgency, type CrmRecord } from "./agency-mail";
import { createAppointment, createLead } from "./crm";
import { allowRequest, getClientIp, hashIp } from "./guard";
import { htmlReply } from "./html-reply";
import { sendLeadReceipt } from "./prospect-mail";
import { parseSubmission, type ValidSubmission } from "./schema";

type Kind = "lead" | "appointment";
interface Outcome {
  status: number;
  body: Record<string, unknown>;
}

const MAX_BODY_CHARS = 16000;
// Pas plus large que la limite du CRM (5 demandes par adresse IP par 10 minutes).
const SUBMIT_MAX = 5;
const SUBMIT_WINDOW_MS = 10 * 60 * 1000;
// Copies de secours quand le CRM répond 429 (sa limite globale) : un plafond par
// instance, pour qu'une inondation ne devienne pas une inondation de mails.
const RATE_LIMITED_MAIL_MAX = 20;
const RATE_LIMITED_MAIL_WINDOW_MS = 60 * 60 * 1000;
const MAIL_TIMEOUT_MS = 6000;
const REPLAY_MS = 10 * 60 * 1000;

/** Champs que le visiteur peut corriger, par nom de champ du CRM. */
const VISIBLE_FIELDS: Record<string, string> = {
  firstName: "firstName",
  lastName: "lastName",
  phone: "phone",
  phoneCountry: "phone",
  email: "email",
  message: "message",
  startsAt: "startsAt",
};

/** Corps JSON (formulaire du site) ou `urlencoded` (formulaire sans JavaScript). */
async function readBody(request: Request) {
  const type = request.headers.get("content-type") ?? "";
  const html = !type.includes("application/json");
  const text = await request.text().catch(() => "");
  if (!text || text.length > MAX_BODY_CHARS) return { html, raw: null };

  try {
    const raw: unknown = html
      ? Object.fromEntries(new URLSearchParams(text))
      : JSON.parse(text);
    const usable = raw && typeof raw === "object" && !Array.isArray(raw);
    return { html, raw: usable ? (raw as Record<string, unknown>) : null };
  } catch {
    return { html, raw: null };
  }
}

/** Une même clé d'idempotence ne déclenche qu'un traitement (double clic). */
const replays = new Map<string, { at: number; outcome: Promise<Outcome> }>();

function once(key: string | undefined, run: () => Promise<Outcome>) {
  if (!key) return run();

  const now = Date.now();
  for (const [other, entry] of replays) {
    if (now - entry.at > REPLAY_MS) replays.delete(other);
  }

  const known = replays.get(key);
  if (known) return known.outcome;

  // Seul un succès est gardé : après un refus, le visiteur corrige et renvoie.
  const outcome = run().then(
    (result) => {
      if (result.status !== 200) replays.delete(key);
      return result;
    },
    (error: unknown) => {
      replays.delete(key);
      throw error;
    }
  );
  replays.set(key, { at: now, outcome });
  return outcome;
}

/** Heures des copies de secours envoyées après un 429 du CRM, sur cette instance. */
let rateLimitedMails: number[] = [];

function allowRateLimitedMail(): boolean {
  const now = Date.now();
  rateLimitedMails = rateLimitedMails.filter((time) => now - time < RATE_LIMITED_MAIL_WINDOW_MS);
  if (rateLimitedMails.length >= RATE_LIMITED_MAIL_MAX) return false;
  rateLimitedMails.push(now);
  return true;
}

function sendNotice(kind: Kind, data: ValidSubmission, crm: CrmRecord) {
  return Promise.race([
    notifyAgency(kind, data, crm),
    new Promise<boolean>((resolve) => setTimeout(() => resolve(false), MAIL_TIMEOUT_MS)),
  ]);
}

async function processSubmission(
  kind: Kind,
  data: ValidSubmission,
  ip: string,
  userAgent: string | undefined
): Promise<Outcome> {
  const { page, cta, locale, ...contact } = data;
  const payload = { ...contact, source: { page, cta, locale }, ipHash: hashIp(ip), userAgent };
  const booking = kind === "appointment" ? await createAppointment(payload) : null;
  const crm = booking ?? (await createLead(payload));

  if (crm.status === "ok") {
    // Rendez-vous enregistré : le CRM prévient lui-même l'agence, pas de copie.
    // Demande de rappel : la copie par mail peut échouer sans conséquence.
    if (kind === "lead") await sendNotice(kind, data, { recorded: true, id: crm.data.id });
    if (kind === "lead" && data.email) await sendLeadReceipt(data.email, ip, locale);
    return {
      status: 200,
      body:
        booking?.status === "ok"
          ? {
              ok: true,
              booked: true,
              startsAt: booking.data.startsAt,
              endsAt: booking.data.endsAt,
            }
          : { ok: true },
    };
  }

  if (crm.status === "conflict" && kind === "appointment") {
    return { status: 409, body: { error: "slot_taken" } };
  }

  let reason = "réponse inattendue du CRM";
  if (crm.status === "unavailable") reason = crm.reason;
  if (crm.status === "rate_limited") {
    // Limite globale du CRM : la demande part par mail, dans la limite du plafond.
    if (!allowRateLimitedMail()) {
      console.error("CRM : limite de fréquence, plafond des copies de secours atteint");
      return { status: 429, body: { error: "rate_limited" } };
    }
    reason = "limite de fréquence du CRM";
  }
  if (crm.status === "invalid") {
    const fields = Object.fromEntries(
      crm.fields
        .filter((name) => name in VISIBLE_FIELDS)
        .map((name) => [VISIBLE_FIELDS[name], "invalid"])
    );
    if (Object.keys(fields).length > 0) {
      return { status: 422, body: { error: "invalid", fields } };
    }
    reason = "le CRM a refusé la demande (422)";
  }

  // Repli : le CRM n'a rien enregistré, la demande part par mail à l'agence.
  // Si ce mail échoue aussi, le visiteur est invité à nous joindre directement.
  const delivered = await sendNotice(kind, data, { recorded: false, reason });
  if (!delivered) return { status: 502, body: { error: "unavailable" } };
  if (kind === "lead" && data.email) await sendLeadReceipt(data.email, ip, locale);
  return {
    status: 200,
    body: kind === "appointment" ? { ok: true, booked: false } : { ok: true },
  };
}

/** Traite `POST /api/site/leads` et `POST /api/site/appointments`. */
export async function handleSubmission(request: Request, kind: Kind): Promise<Response> {
  const ip = getClientIp(request.headers);
  const { html, raw } = await readBody(request);
  const locale: SiteLocale = raw?.locale === "en" ? "en" : "fr";
  const reply = ({ status, body }: Outcome) =>
    html
      ? htmlReply(status, locale)
      : Response.json(body, { status, headers: { "Cache-Control": "no-store" } });

  if (!allowRequest("submit", ip, SUBMIT_MAX, SUBMIT_WINDOW_MS)) {
    return reply({ status: 429, body: { error: "rate_limited" } });
  }
  if (!raw) return reply({ status: 422, body: { error: "invalid", fields: {} } });

  // Champ piège rempli : un robot. Réponse de succès factice, rien n'est envoyé.
  const trap = raw[HONEYPOT_FIELD];
  if (trap !== undefined && trap !== null && trap !== "") {
    return reply({
      status: 200,
      body: kind === "appointment" ? { ok: true, booked: true } : { ok: true },
    });
  }

  const parsed = parseSubmission(raw, kind === "appointment");
  if (!parsed.ok) {
    return reply({ status: 422, body: { error: "invalid", fields: parsed.fields } });
  }

  const userAgent =
    request.headers
      .get("user-agent")
      ?.replace(/[^\x20-\x7e]/g, "")
      .slice(0, LIMITS.userAgent) || undefined;
  const key = parsed.data.idempotencyKey;

  try {
    return reply(
      await once(key && `${kind}:${key}`, () => processSubmission(kind, parsed.data, ip, userAgent))
    );
  } catch (error) {
    console.error("Formulaire du site :", error instanceof Error ? error.message : error);
    return reply({ status: 502, body: { error: "unavailable" } });
  }
}
