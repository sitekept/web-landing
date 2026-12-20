import { HONEYPOT_FIELD } from "./limits";
import type { ContactValues, FieldErrorCode, FieldErrors, FieldName } from "./types";
import type { SiteLocale } from "@/i18n/locale";

/** Un peu plus que le délai du serveur (8 s pour le CRM, puis le mail). */
const CLIENT_TIMEOUT_MS = 20000;

const FIELD_NAMES: FieldName[] = [
  "firstName",
  "lastName",
  "phone",
  "email",
  "message",
  "startsAt",
];
const CODES: FieldErrorCode[] = ["required", "invalid", "tooLong", "chars"];

export type PostResult =
  | { kind: "ok"; data: Record<string, unknown> }
  | { kind: "invalid"; fields: FieldErrors }
  | { kind: "conflict" }
  | { kind: "rate" }
  | { kind: "error" };

export interface SubmissionContext {
  locale: SiteLocale;
  /** Bouton d'origine, en kebab-case. */
  cta: string;
  idempotencyKey: string;
  honeypot: string;
}

/** Corps commun aux deux routes : les champs, la provenance et le champ piège. */
export function buildBody(
  values: ContactValues,
  context: SubmissionContext,
  extra: Record<string, string> = {}
): Record<string, string> {
  return {
    ...values,
    ...extra,
    locale: context.locale,
    cta: context.cta,
    page: window.location.pathname,
    idempotencyKey: context.idempotencyKey,
    [HONEYPOT_FIELD]: context.honeypot,
  };
}

function readFields(value: unknown): FieldErrors {
  const fields: FieldErrors = {};
  if (!value || typeof value !== "object") return fields;
  for (const name of FIELD_NAMES) {
    const code = (value as Record<string, unknown>)[name];
    if (typeof code === "string") {
      fields[name] = CODES.includes(code as FieldErrorCode)
        ? (code as FieldErrorCode)
        : "invalid";
    }
  }
  return fields;
}

/** Envoie le formulaire à une route du site et ramène la réponse à cinq cas. */
export async function postForm(
  url: string,
  body: Record<string, string>
): Promise<PostResult> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
    });
    const data: unknown = await response.json().catch(() => null);
    const json = data && typeof data === "object" ? (data as Record<string, unknown>) : {};

    if (response.ok && json.ok === true) return { kind: "ok", data: json };
    if (response.status === 409) return { kind: "conflict" };
    if (response.status === 429) return { kind: "rate" };
    if (response.status === 422) {
      const fields = readFields(json.fields);
      return Object.keys(fields).length > 0 ? { kind: "invalid", fields } : { kind: "error" };
    }
    return { kind: "error" };
  } catch {
    return { kind: "error" };
  }
}

/** Conversion : l'unique objectif du site (« événement clé » dans GA4). */
export function trackLead(label: string) {
  if (typeof window.gtag === "function") {
    window.gtag("event", "generate_lead", {
      event_category: "contact",
      event_label: label,
    });
  }
}
