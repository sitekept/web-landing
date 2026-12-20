/**
 * Anciennes adresses → nouvelles adresses.
 *
 * Seule source de ces redirections : `next.config.ts` les sert, et
 * `pnpm check:urls` les vérifie. Ne jamais retirer une ligne : une adresse qui
 * a été publiée doit toujours mener quelque part.
 *
 * Fichier sans alias `@/` : il est importé par `next.config.ts` et par un
 * script Node.
 */
export interface LegacyRedirect {
  source: string;
  destination: string;
}

export const LEGACY_REDIRECTS: LegacyRedirect[] = [
  { source: "/realization", destination: "/realisations" },
  // Captures de l'ancien portfolio (`/realization/*.png`).
  { source: "/realization/:file*", destination: "/realisations" },
  { source: "/template", destination: "/templates" },
  {
    source: "/site-internet-dentiste",
    destination: "/offres/site-cabinet-dentaire",
  },
  {
    source: "/en/dentist-website",
    destination: "/en/offers/dental-practice-website",
  },
];

/** `statusCode: 301` : avec `permanent: true`, Next répond 308. */
export function legacyRedirects() {
  return LEGACY_REDIRECTS.map((redirect) => ({
    ...redirect,
    statusCode: 301 as const,
  }));
}
