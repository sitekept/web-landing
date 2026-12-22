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
 * Démos de templates retirées de ce dépôt le 2026-12-20 (conservées dans le
 * dépôt `sitekept/template`). Pour chaque démo : l'accueil et toutes les
 * sous-pages, en français puis en anglais, vers la page métier correspondante
 * ou, à défaut, vers les réalisations. Une seule règle par motif suffirait
 * (`:path*` couvre aussi la racine), les deux sont écrites pour la lisibilité.
 */
const REALISATIONS: [string, string] = ["/realisations", "/en/our-work"];
const DENTISTE: [string, string] = [
  "/offres/site-cabinet-dentaire",
  "/en/offers/dental-practice-website",
];
const metier = (fr: string, en: string): [string, string] => [
  `/site-internet-${fr}`,
  `/en/${en}`,
];

const RETIRED_DEMOS: Record<string, [string, string]> = {
  boulangerie: metier("boulangerie", "bakery-website"),
  fleuriste: metier("fleuriste", "florist-website"),
  patisserie: metier("patisserie", "pastry-shop-website"),
  pattiserie: metier("patisserie", "pastry-shop-website"),
  "plombier-chauffagiste": metier("plombier", "plumber-website"),
  "salon-coiffure": metier("salon-de-coiffure", "hair-salon-website"),
  "menage-nettoyage": metier("entreprise-nettoyage", "cleaning-company-website"),
  "restaurant-bistrot": metier("restaurant", "restaurant-website"),
  "architecte-interieur": metier(
    "architecte-interieur",
    "interior-designer-website"
  ),
  "cabinet-avocat": metier("avocat", "law-firm-website"),
  avocate: metier("avocat", "law-firm-website"),
  "avocate-tel-aviv": metier("avocat", "law-firm-website"),
  "agence-immobiliere": metier(
    "agence-immobiliere",
    "real-estate-agency-website"
  ),
  ordinateur: metier("reparation-informatique", "computer-repair-website"),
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
