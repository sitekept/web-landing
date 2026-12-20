import { fetchSlots } from "@/features/lead/server/crm";
import { allowRequest, getClientIp } from "@/features/lead/server/guard";

export const dynamic = "force-dynamic";

const NO_STORE = { headers: { "Cache-Control": "no-store" } };
const DEFAULT_DAYS = 14;

/** Date du jour à Paris, `YYYY-MM-DD`. */
function todayInParis(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Paris",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/**
 * Créneaux libres, lus dans le CRM par le serveur. `?days=N` (1 à 31, 14 par
 * défaut). Réponse : `{ available: true, timezone, slotMinutes, days }`, ou
 * `{ available: false }` quand le CRM n'est pas configuré ou ne répond pas : la
 * page affiche alors le formulaire de rappel, sans erreur technique.
 */
export async function GET(request: Request) {
  if (!allowRequest("slots", getClientIp(request.headers), 60, 10 * 60 * 1000)) {
    return Response.json({ available: false }, NO_STORE);
  }

  const asked = Number(new URL(request.url).searchParams.get("days"));
  const days = Number.isInteger(asked) && asked >= 1 && asked <= 31 ? asked : DEFAULT_DAYS;
  const result = await fetchSlots(todayInParis(), days);
  if (result.status !== "ok") return Response.json({ available: false }, NO_STORE);

  const now = Date.now();
  return Response.json(
    {
      available: true,
      timezone: result.data.timezone,
      slotMinutes: result.data.slotMinutes,
      days: result.data.days.map((day) => ({
        date: day.date,
        slots: day.slots.filter((slot) => Date.parse(slot) > now),
      })),
    },
    NO_STORE
  );
}
