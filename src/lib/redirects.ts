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
  { source: "/template", destination: "/realisations" },
  // Galerie et catalogue admin des démos de templates, retirés le 2026-12-20.
  { source: "/templates", destination: "/realisations" },
  { source: "/en/templates", destination: "/en/our-work" },
  { source: "/admin-templates-7q4p9s2m", destination: "/" },
  {
    source: "/site-internet-dentiste",
    destination: "/offres/site-cabinet-dentaire",
  },
  {
    source: "/en/dentist-website",
    destination: "/en/offers/dental-practice-website",
  },
  // Offres devenues des pages service (refonte du 2026-12-20). Un seul saut.
  { source: "/offres/crm-sur-mesure", destination: "/services/crm-back-office" },
  { source: "/offres/integration-ia", destination: "/services/ia-automatisation" },
  {
    source: "/offres/campagnes-publicitaires",
    destination: "/services/reseaux-sociaux-publicite",
  },
  { source: "/en/offers/custom-crm", destination: "/en/services/crm-back-office" },
  { source: "/en/offers/ai-integration", destination: "/en/services/ai-automation" },
  { source: "/en/offers/ad-campaigns", destination: "/en/services/social-media-ads" },
  // Pages de détail des réalisations, retirées : tout est sur la liste.
  ...["45beach-or-hakerem", "iaformaplus", "les-assureurs-experts"].flatMap((slug) => [
    { source: `/realisations/${slug}`, destination: "/realisations" },
    { source: `/en/our-work/${slug}`, destination: "/en/our-work" },
  ]),
];

/**
 * Pages par métier retirées le 2026-12-22 (français, anglais) : toutes vers la
 * page service Site internet, en un seul saut.
 */
const PAGES_METIER: [string, string][] = [
  ["plombier", "plumber-website"],
  ["restaurant", "restaurant-website"],
  ["salon-de-coiffure", "hair-salon-website"],
  ["boulangerie", "bakery-website"],
  ["patisserie", "pastry-shop-website"],
  ["fleuriste", "florist-website"],
  ["reparation-informatique", "computer-repair-website"],
  ["entreprise-nettoyage", "cleaning-company-website"],
  ["architecte-interieur", "interior-designer-website"],
  ["avocat", "law-firm-website"],
  ["agence-immobiliere", "real-estate-agency-website"],
];

/**
 * Démos de templates retirées de ce dépôt le 2026-12-20 (conservées dans le
 * dépôt `sitekept/template`). Pour chaque démo : l'accueil et toutes les
 * sous-pages, en français puis en anglais, vers la page service Site internet,
 * l'offre cabinet dentaire ou les réalisations. Une seule règle par motif suffirait
 * (`:path*` couvre aussi la racine), les deux sont écrites pour la lisibilité.
 */
const SITE_INTERNET: [string, string] = [
  "/services/site-internet",
  "/en/services/website",
];
const REALISATIONS: [string, string] = ["/realisations", "/en/our-work"];
const DENTISTE: [string, string] = [
  "/offres/site-cabinet-dentaire",
  "/en/offers/dental-practice-website",
];
const RETIRED_DEMOS: Record<string, [string, string]> = {
  boulangerie: SITE_INTERNET,
  fleuriste: SITE_INTERNET,
  patisserie: SITE_INTERNET,
  pattiserie: SITE_INTERNET,
  "plombier-chauffagiste": SITE_INTERNET,
  "salon-coiffure": SITE_INTERNET,
  "menage-nettoyage": SITE_INTERNET,
  "restaurant-bistrot": SITE_INTERNET,
  "architecte-interieur": SITE_INTERNET,
  "cabinet-avocat": SITE_INTERNET,
  avocate: SITE_INTERNET,
  "avocate-tel-aviv": SITE_INTERNET,
  "agence-immobiliere": SITE_INTERNET,
  ordinateur: SITE_INTERNET,
  dentiste: DENTISTE,
  "e-commerce": REALISATIONS,
  electricien: REALISATIONS,
  osteopathe: REALISATIONS,
  "reparation-mobile": REALISATIONS,
  "spa-massage": REALISATIONS,
  "coffee-shop": REALISATIONS,
  "createur-culinaire": REALISATIONS,
  "garage-auto": REALISATIONS,
  photographe: REALISATIONS,
  "expert-comptable": REALISATIONS,
};

LEGACY_REDIRECTS.push(
  ...PAGES_METIER.flatMap(([fr, en]) => [
    { source: `/site-internet-${fr}`, destination: SITE_INTERNET[0] },
    { source: `/en/${en}`, destination: SITE_INTERNET[1] },
  ]),
  ...Object.entries(RETIRED_DEMOS).flatMap(([slug, [fr, en]]) => [
    { source: `/${slug}`, destination: fr },
    { source: `/${slug}/:path*`, destination: fr },
    { source: `/en/${slug}`, destination: en },
    { source: `/en/${slug}/:path*`, destination: en },
  ])
);

/** `statusCode: 301` : avec `permanent: true`, Next répond 308. */
export function legacyRedirects() {
  return LEGACY_REDIRECTS.map((redirect) => ({
    ...redirect,
    statusCode: 301 as const,
  }));
}
