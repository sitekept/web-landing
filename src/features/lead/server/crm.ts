import "server-only";
import { z } from "zod";
import { ENV } from "@/lib/env";

/** Délai maximal d'un appel au CRM. Au-delà, le site se replie. */
const TIMEOUT_MS = 8000;

export type CrmResult<Data> =
  | { status: "ok"; data: Data }
  | { status: "conflict" }
  /** Refus 422 : noms des champs en cause, quand le CRM les donne. */
  | { status: "invalid"; fields: string[] }
  | { status: "rate_limited" }
  /** Non configuré, en panne, trop lent, ou réponse inattendue. */
  | { status: "unavailable"; reason: string };

export function isCrmConfigured(): boolean {
  return Boolean(ENV.CRM_API_URL && ENV.SITE_API_SECRET);
}

async function call<Data>(
  path: string,
  schema: z.ZodType<Data, z.ZodTypeDef, unknown>,
  body?: Record<string, unknown>
): Promise<CrmResult<Data>> {
  const base = ENV.CRM_API_URL;
  const secret = ENV.SITE_API_SECRET;
  if (!base || !secret) return { status: "unavailable", reason: "CRM non configuré" };

  try {
    const response = await fetch(`${base}${path}`, {
      method: body ? "POST" : "GET",
      headers: {
        Authorization: `Bearer ${secret}`,
        Accept: "application/json",
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });

    if (response.status === 409) return { status: "conflict" };
    if (response.status === 429) return { status: "rate_limited" };

    const json: unknown = await response.json().catch(() => null);

    if (response.status === 422) {
      const fields = (json as { fields?: unknown } | null)?.fields;
      const names = Array.isArray(fields)
        ? fields
        : fields && typeof fields === "object"
          ? Object.keys(fields)
          : [];
      return {
        status: "invalid",
        fields: names.filter((name): name is string => typeof name === "string"),
      };
    }
    if (!response.ok) {
      return unavailable(path, `le CRM a répondu ${response.status}`);
    }

    const parsed = schema.safeParse(json);
    return parsed.success
      ? { status: "ok", data: parsed.data }
      : unavailable(path, "réponse du CRM illisible");
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    return unavailable(
      path,
      timedOut ? "le CRM n'a pas répondu en 8 secondes" : "le CRM est injoignable"
    );
  }
}

// Journal sans donnée personnelle ni secret : le chemin et la raison.
function unavailable(path: string, reason: string): CrmResult<never> {
  console.error(`CRM indisponible (${path.split("?")[0]}) : ${reason}`);
  return { status: "unavailable", reason };
}

const idSchema = z.object({ id: z.union([z.string(), z.number()]).transform(String) });

const appointmentSchema = idSchema.extend({
  startsAt: z.string().datetime({ offset: true }),
  endsAt: z.string().datetime({ offset: true }),
});

const slotsSchema = z.object({
  timezone: z.string().min(1).max(64),
  slotMinutes: z.number().int().positive().max(600),
  days: z
    .array(
      z.object({
        date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
        slots: z.array(z.string().datetime({ offset: true })).max(200),
      })
    )
    .max(31),
});

export type CrmSlots = z.infer<typeof slotsSchema>;

export function createLead(payload: Record<string, unknown>) {
  return call("/api/public/site/leads", idSchema, payload);
}

export function createAppointment(payload: Record<string, unknown>) {
  return call("/api/public/site/appointments", appointmentSchema, payload);
}

export function fetchSlots(from: string, days: number) {
  return call(`/api/public/site/slots?from=${from}&days=${days}`, slotsSchema);
}
