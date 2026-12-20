import "server-only";
import { createHash } from "node:crypto";
import { ENV } from "@/lib/env";

/** Adresse du visiteur, telle que la plateforme la transmet. */
export function getClientIp(headers: Headers): string {
  const real = headers.get("x-real-ip")?.trim();
  const forwarded = headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  return real || forwarded || "unknown";
}

/**
 * Empreinte de l'adresse IP pour le CRM : SHA-256 de l'adresse et d'un sel
 * connu du serveur seul. L'adresse en clair ne quitte jamais le site.
 */
export function hashIp(ip: string): string | undefined {
  const salt = ENV.IP_HASH_SALT ?? ENV.SITE_API_SECRET;
  if (!salt || ip === "unknown") return undefined;
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex");
}

const MAX_TRACKED_KEYS = 5000;
const hits = new Map<string, number[]>();

/**
 * Limite de fréquence en mémoire, par adresse. Propre à chaque instance du
 * serveur : elle freine un abus depuis une même source, en plus de la limite du
 * CRM, sans être une limite globale stricte.
 */
export function allowRequest(
  bucket: string,
  ip: string,
  max: number,
  windowMs: number
): boolean {
  const now = Date.now();
  const key = `${bucket}:${ip}`;
  const recent = (hits.get(key) ?? []).filter((time) => now - time < windowMs);

  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }

  if (hits.size >= MAX_TRACKED_KEYS) {
    for (const [other, times] of hits) {
      if (times.every((time) => now - time >= windowMs)) hits.delete(other);
    }
    if (hits.size >= MAX_TRACKED_KEYS) hits.clear();
  }

  hits.set(key, [...recent, now]);
  return true;
}
