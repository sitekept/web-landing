import { handleSubmission } from "@/features/lead/server/handle-submission";

export const dynamic = "force-dynamic";

/**
 * Rendez-vous. Mêmes champs que `/api/site/leads`, avec `email` obligatoire,
 * `startsAt` (ISO UTC) et `timezone` (IANA). Réponses : 200 `{ ok: true,
 * booked: true, startsAt, endsAt }`, ou `{ ok: true, booked: false }` quand le
 * CRM n'a pas pu l'enregistrer et que la demande est partie par mail ; 409
 * `{ error: "slot_taken" }` ; 422, 429 et 502 comme pour une demande.
 */
export function POST(request: Request) {
  return handleSubmission(request, "appointment");
}
