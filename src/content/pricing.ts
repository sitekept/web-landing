import type { LocalizedText, SiteLocale } from "@/i18n/locale";

/**
 * Source unique de tous les prix du site Sitekept.
 *
 * Aucune page, aucune vue, aucun texte ne doit écrire un montant ou un délai
 * à la main : tout passe par les constantes et les fonctions de ce fichier
 * (`formatOfferPrice`, `formatEuro`, etc.). Changer un prix ici le change
 * partout.
 *
 * Données pures, sans React : importable côté serveur comme côté client.
 * Les montants sont en centimes (entiers) pour éviter les erreurs d'arrondi.
 * Les chemins sont les chemins français ; leur équivalent anglais est donné
 * par la table de chemins (`src/lib/i18n-paths.ts`, `src/lib/localized-routes.ts`).
 */

/** Remise accordée sur les abonnements payés à l'année (20 %). */
export const ANNUAL_DISCOUNT = 0.2;

/** Acompte demandé à la commande d'un site ou d'un CRM (50 %). */
export const DEPOSIT_RATE = 0.5;

/** Minimum mensuel de la gestion des publicités payantes (200 €). */
export const ADS_MIN_MONTHLY_CENTS = 20000;

/** Part du budget publicitaire facturée quand elle dépasse le minimum (12 %). */
export const ADS_BUDGET_RATE = 0.12;

/** Délais, tous en jours ouvrés. */
export const SITE_DELIVERY_BUSINESS_DAYS = 7;
export const SITE_CRM_DELIVERY_BUSINESS_DAYS = 28;
export const SOCIAL_AUTOMATION_SETUP_BUSINESS_DAYS = 7;

export const DELIVERY_BUSINESS_DAYS = {
  site: SITE_DELIVERY_BUSINESS_DAYS,
  "site-crm": SITE_CRM_DELIVERY_BUSINESS_DAYS,
  "reseaux-automatisation": SOCIAL_AUTOMATION_SETUP_BUSINESS_DAYS,
} as const;

/** Mois de maintenance offerts avec l'automatisation des réseaux. */
export const SOCIAL_AUTOMATION_FREE_MAINTENANCE_MONTHS = 2;

export type ServiceId =
  | "site-internet"
  | "crm-back-office"
  | "ia-automatisation"
  | "reseaux-sociaux-publicite";

/** Chemins français des pages service. */
export const SERVICE_PATHS = {
  "site-internet": "/services/site-internet",
  "crm-back-office": "/services/crm-back-office",
  "ia-automatisation": "/services/ia-automatisation",
  "reseaux-sociaux-publicite": "/services/reseaux-sociaux-publicite",
} as const satisfies Record<ServiceId, string>;

export const CONDITIONS_PATH = "/conditions-de-vente";
export const PRICING_PATH = "/tarifs";

export type OfferId =
  | "site"
  | "site-crm"
  | "ia"
  | "3d"
  | "maintenance-essentiel"
  | "maintenance-pro"
  | "maintenance-premium"
  | "seo-geo"
  | "reseaux-automatisation"
  | "contenus-essentiel"
  | "contenus-pro"
  | "contenus-premium"
  | "pubs";

/**
 * - `once` : payé une fois ;
 * - `quote` : sur devis, sans montant ;
 * - `per-page` : prix par page ;
 * - `monthly` : abonnement mensuel.
 */
export type OfferBilling = "once" | "quote" | "per-page" | "monthly";

/** Identifiants d'ancre de la page Conditions de vente. */
export type ConditionsAnchor =
  | "site-internet"
  | "site-crm"
  | "ia-automatisation"
  | "3d"
  | "maintenance"
  | "seo-geo"
  | "reseaux"
  | "pubs";

export interface OfferDefinition {
  label: LocalizedText;
  /** Montant en centimes ; `null` pour une offre sur devis. */
  amountCents: number | null;
  billing: OfferBilling;
  /** Prix « à partir de ». */
  fromPrice: boolean;
  /** Montant minimum (le prix réel peut être plus élevé). */
  minimum: boolean;
  /** Paiement annuel possible, avec la remise `ANNUAL_DISCOUNT`. */
  annualAllowed: boolean;
  service: ServiceId;
  conditionsAnchor: ConditionsAnchor;
}

export const OFFERS = {
  site: {
    label: { fr: "Site internet", en: "Website" },
    amountCents: 100000,
    billing: "once",
    fromPrice: true,
    minimum: false,
    annualAllowed: false,
    service: "site-internet",
    conditionsAnchor: "site-internet",
  },
  "site-crm": {
    label: { fr: "Site + CRM intégré", en: "Website + built-in CRM" },
    amountCents: 170000,
    billing: "once",
    fromPrice: false,
    minimum: false,
    annualAllowed: false,
    service: "crm-back-office",
    conditionsAnchor: "site-crm",
  },
  ia: {
    label: { fr: "IA et sur-mesure", en: "AI and custom builds" },
    amountCents: null,
    billing: "quote",
    fromPrice: false,
    minimum: false,
    annualAllowed: false,
    service: "ia-automatisation",
    conditionsAnchor: "ia-automatisation",
  },
  "3d": {
    label: { fr: "3D immersive", en: "Immersive 3D" },
    amountCents: 49900,
    billing: "per-page",
    fromPrice: false,
    minimum: false,
    annualAllowed: false,
    service: "site-internet",
    conditionsAnchor: "3d",
  },
  "maintenance-essentiel": {
    label: { fr: "Maintenance Essentiel", en: "Essential maintenance" },
    amountCents: 2999,
    billing: "monthly",
    fromPrice: false,
    minimum: false,
    annualAllowed: true,
    service: "site-internet",
    conditionsAnchor: "maintenance",
  },
  "maintenance-pro": {
    label: { fr: "Maintenance Pro", en: "Pro maintenance" },
    amountCents: 4999,
    billing: "monthly",
    fromPrice: false,
    minimum: false,
    annualAllowed: true,
    service: "crm-back-office",
    conditionsAnchor: "maintenance",
  },
  "maintenance-premium": {
    label: { fr: "Maintenance Premium", en: "Premium maintenance" },
    amountCents: 9999,
    billing: "monthly",
    fromPrice: false,
    minimum: false,
    annualAllowed: true,
    service: "crm-back-office",
    conditionsAnchor: "maintenance",
  },
  "seo-geo": {
    label: { fr: "SEO / GEO / AEO", en: "SEO / GEO / AEO" },
    amountCents: 7000,
    billing: "monthly",
    fromPrice: false,
    minimum: false,
    annualAllowed: true,
    service: "site-internet",
    conditionsAnchor: "seo-geo",
  },
  "reseaux-automatisation": {
    label: { fr: "Automatisation des réseaux", en: "Social media automation" },
    amountCents: 11999,
    billing: "once",
    fromPrice: false,
    minimum: false,
    annualAllowed: false,
    service: "reseaux-sociaux-publicite",
    conditionsAnchor: "reseaux",
  },
  "contenus-essentiel": {
    label: { fr: "Contenus Essentiel", en: "Essential content" },
    amountCents: 7999,
    billing: "monthly",
    fromPrice: false,
    minimum: false,
    annualAllowed: true,
    service: "reseaux-sociaux-publicite",
    conditionsAnchor: "reseaux",
  },
  "contenus-pro": {
    label: { fr: "Contenus Pro", en: "Pro content" },
    amountCents: 11999,
    billing: "monthly",
    fromPrice: false,
    minimum: false,
    annualAllowed: true,
    service: "reseaux-sociaux-publicite",
    conditionsAnchor: "reseaux",
  },
  "contenus-premium": {
    label: { fr: "Contenus Premium", en: "Premium content" },
    amountCents: 19999,
    billing: "monthly",
    fromPrice: false,
    minimum: false,
    annualAllowed: true,
    service: "reseaux-sociaux-publicite",
    conditionsAnchor: "reseaux",
  },
  pubs: {
    label: { fr: "Gestion des pubs payantes", en: "Paid ads management" },
    amountCents: ADS_MIN_MONTHLY_CENTS,
    billing: "monthly",
    fromPrice: false,
    minimum: true,
    annualAllowed: false,
    service: "reseaux-sociaux-publicite",
    conditionsAnchor: "pubs",
  },
} as const satisfies Record<OfferId, OfferDefinition>;

export const OFFER_IDS = Object.keys(OFFERS) as OfferId[];

export function getOffer(id: OfferId): OfferDefinition {
  return OFFERS[id];
}

const NUMBER_LOCALES: Record<SiteLocale, string> = {
  fr: "fr-FR",
  en: "en-GB",
};

/**
 * Montant en euros prêt à afficher : FR « 1 000 € », « 29,99 € » ;
 * EN « €1,000 », « €29.99 ». Sans décimales quand le montant est rond.
 */
export function formatEuro(cents: number, locale: SiteLocale): string {
  const round = cents % 100 === 0;
  return new Intl.NumberFormat(NUMBER_LOCALES[locale], {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: round ? 0 : 2,
    maximumFractionDigits: round ? 0 : 2,
  }).format(cents / 100);
}

/** Pourcentage prêt à afficher : FR « 12 % », EN « 12% ». */
export function formatPercent(rate: number, locale: SiteLocale): string {
  return new Intl.NumberFormat(NUMBER_LOCALES[locale], {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(rate);
}

/** Total payé en une fois pour l'année : 12 mois moins la remise, au centime. */
export function annualTotalCents(monthlyCents: number): number {
  const keptPercent = Math.round((1 - ANNUAL_DISCOUNT) * 100);
  return Math.round((monthlyCents * 12 * keptPercent) / 100);
}

/** Équivalent mensuel d'un abonnement payé à l'année, au centime. */
export function annualMonthlyEquivalentCents(monthlyCents: number): number {
  return Math.round(annualTotalCents(monthlyCents) / 12);
}

/** Frais mensuels de gestion des pubs : le plus grand entre le minimum et 12 % du budget. */
export function adsMonthlyFeeCents(budgetCents: number): number {
  return Math.max(
    ADS_MIN_MONTHLY_CENTS,
    Math.round(budgetCents * ADS_BUDGET_RATE)
  );
}

/** Acompte à la commande (50 %), au centime. */
export function depositCents(totalCents: number): number {
  return Math.round(totalCents * DEPOSIT_RATE);
}

const PRICE_WORDS = {
  fr: {
    from: "à partir de",
    quote: "sur devis",
    perPage: "par page",
    perMonth: "/mois",
    perYear: "/an",
    minimum: "minimum",
  },
  en: {
    from: "from",
    quote: "on quote",
    perPage: "per page",
    perMonth: "/month",
    perYear: "/year",
    minimum: "minimum",
  },
} as const satisfies Record<SiteLocale, Record<string, string>>;

/**
 * Prix d'une offre prêt à afficher, dans la langue demandée.
 *
 * `billing: "annual"` n'a d'effet que sur les offres qui acceptent le paiement
 * annuel ; pour les autres, le prix habituel est rendu.
 */
export function formatOfferPrice(
  id: OfferId,
  locale: SiteLocale,
  billing: "monthly" | "annual" = "monthly"
): string {
  const offer: OfferDefinition = OFFERS[id];
  const words = PRICE_WORDS[locale];

  if (offer.billing === "quote" || offer.amountCents === null) {
    return words.quote;
  }

  const amount = offer.amountCents;

  switch (offer.billing) {
    case "once":
      return offer.fromPrice
        ? `${words.from} ${formatEuro(amount, locale)}`
        : formatEuro(amount, locale);
    case "per-page":
      return `${formatEuro(amount, locale)} ${words.perPage}`;
    case "monthly": {
      if (billing === "annual" && offer.annualAllowed) {
        return `${formatEuro(annualTotalCents(amount), locale)}${words.perYear}`;
      }
      const monthly = `${formatEuro(amount, locale)}${words.perMonth}`;
      return offer.minimum ? `${monthly} ${words.minimum}` : monthly;
    }
  }
}
