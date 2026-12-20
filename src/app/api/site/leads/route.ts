import { handleSubmission } from "@/features/lead/server/handle-submission";

export const dynamic = "force-dynamic";

/**
 * Demande de rappel. Corps JSON : `firstName`, `lastName`, `phone`,
 * `phoneCountry`, `email?`, `message?`, `offer?`, `page`, `cta`, `locale`,
 * `idempotencyKey`. Réponses : 200 `{ ok: true }`, 422 `{ error: "invalid",
 * fields }`, 429 `{ error: "rate_limited" }`, 502 `{ error: "unavailable" }`.
 */
export function POST(request: Request) {
  return handleSubmission(request, "lead");
}
