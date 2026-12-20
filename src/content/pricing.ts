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
  /**
   * Prix payé une fois affiché avec « une fois » / « one-off », pour ne pas le
   * confondre avec un abonnement voisin (automatisation des réseaux).
   */
  oneOff?: boolean;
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
    oneOff: true,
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

/** Budget pub de l'exemple affiché sur les pages (3 000 €). */
export const ADS_EXAMPLE_BUDGET_CENTS = 300000;

/**
 * Tableaux comparatifs de la page Tarifs : trois groupes d'offres, chacun avec
 * la même liste de lignes pour toutes ses offres. Le contenu reprend, à la
 * lettre, la page Conditions de vente (`src/content/conditions-de-vente.tsx`).
 *
 * Une cellule vaut `false` (non inclus), `true` (inclus) ou un texte (inclus,
 * avec sa quantité). Dans un groupe, chaque offre reprend tout ce que contient
 * la précédente.
 */
export type ComparisonGroupId = "sites" | "maintenance" | "contenus";

export type ComparisonCell = boolean | LocalizedText;

export interface ComparisonRow {
  id: string;
  label: LocalizedText;
  /** Précision affichée sous le libellé. */
  detail?: LocalizedText;
  /** Une cellule par offre, dans l'ordre de `offers`. */
  cells: readonly [ComparisonCell, ComparisonCell, ComparisonCell];
}

export interface ComparisonGroup {
  offers: readonly [OfferId, OfferId, OfferId];
  rows: readonly ComparisonRow[];
}

export const COMPARISON_GROUPS = {
  sites: {
    offers: ["site", "site-crm", "ia"],
    rows: [
      {
        id: "pages",
        label: { fr: "Site de 5 pages", en: "5-page website" },
        detail: {
          fr: "accueil, services, à propos, contact et une page de votre choix",
          en: "home, services, about, contact and one page of your choice",
        },
        cells: [true, true, true],
      },
      {
        id: "domaine",
        label: {
          fr: "Aide pour le nom de domaine",
          en: "Help with the domain name",
        },
        detail: {
          fr: "on vous aide à le trouver et on fait les démarches d'achat ; il est payé par vous et enregistré à votre nom",
          en: "we help you find it and handle the purchase; you pay for it and it is registered in your name",
        },
        cells: [true, true, true],
      },
      {
        id: "logo",
        label: { fr: "Création du logo", en: "Logo design" },
        cells: [true, true, true],
      },
      {
        id: "direction-artistique",
        label: {
          fr: "Aide pour la direction artistique",
          en: "Help with the art direction",
        },
        cells: [true, true, true],
      },
      {
        id: "mise-en-ligne",
        label: {
          fr: "Mise en ligne, jusqu'en production",
          en: "Putting the site live, all the way to production",
        },
        cells: [true, true, true],
      },
      {
        id: "propriete",
        label: {
          fr: "Site et hébergement à votre nom",
          en: "Website and hosting in your name",
        },
        detail: {
          fr: "le site vous appartient",
          en: "the website belongs to you",
        },
        cells: [true, true, true],
      },
      {
        id: "crm",
        label: { fr: "CRM intégré, 6 modules", en: "Built-in CRM, 6 modules" },
        detail: {
          fr: "contacts et leads, demandes du formulaire, devis, agenda des rendez-vous, tableau de bord, relances par mail",
          en: "contacts and leads, form requests, quotes, appointment calendar, dashboard, email follow-ups",
        },
        cells: [false, true, true],
      },
      {
        id: "reprise-donnees",
        label: {
          fr: "Reprise de vos données existantes",
          en: "Import of your existing data",
        },
        detail: {
          fr: "une seule fois, par exemple un fichier Excel",
          en: "one time, for example an Excel file",
        },
        cells: [false, true, true],
      },
      {
        id: "comptes",
        label: {
          fr: "Jusqu'à 3 comptes utilisateurs",
          en: "Up to 3 user accounts",
        },
        cells: [false, true, true],
      },
      {
        id: "ia",
        label: {
          fr: "IA et développements sur mesure",
          en: "AI and custom development",
        },
        detail: {
          fr: "le devis, établi après un appel, fixe le périmètre et le délai",
          en: "the quote, drawn up after a call, sets the scope and the timeline",
        },
        cells: [false, false, true],
      },
    ],
  },
  maintenance: {
    offers: ["maintenance-essentiel", "maintenance-pro", "maintenance-premium"],
    rows: [
      {
        id: "modifications",
        label: { fr: "Modifications du site", en: "Website changes" },
        cells: [
          { fr: "1 par mois", en: "1 per month" },
          { fr: "3 par mois", en: "3 per month" },
          { fr: "jusqu'à 5 par mois", en: "up to 5 per month" },
        ],
      },
      {
        id: "controle",
        label: { fr: "Contrôle du site", en: "Website check" },
        cells: [true, true, true],
      },
      {
        id: "sauvegardes",
        label: { fr: "Sauvegardes", en: "Backups" },
        cells: [false, true, true],
      },
      {
        id: "crm",
        label: { fr: "Maintenance du CRM", en: "CRM maintenance" },
        cells: [false, true, true],
      },
      {
        id: "crm-modification",
        label: {
          fr: "Une modification du CRM par mois",
          en: "One CRM change per month",
        },
        cells: [false, true, true],
      },
      {
        id: "rapport",
        label: { fr: "Rapport mensuel", en: "Monthly report" },
        cells: [false, true, true],
      },
      {
        id: "crm-ameliorations",
        label: {
          fr: "Améliorations du CRM, validées au préalable",
          en: "CRM improvements, approved in advance",
        },
        detail: {
          fr: "un nouveau module reste sur devis",
          en: "a new module is quoted separately",
        },
        cells: [false, false, true],
      },
      {
        id: "priorite",
        label: { fr: "Réponse prioritaire", en: "Priority response" },
        cells: [false, false, true],
      },
    ],
  },
  contenus: {
    offers: ["contenus-essentiel", "contenus-pro", "contenus-premium"],
    rows: [
      {
        id: "posts",
        label: { fr: "Posts par mois", en: "Posts per month" },
        cells: [
          { fr: "10, soit 1 tous les 3 jours", en: "10, that is 1 every 3 days" },
          { fr: "15", en: "15" },
          { fr: "20", en: "20" },
        ],
      },
      {
        id: "stories",
        label: { fr: "Stories", en: "Stories" },
        cells: [
          { fr: "chaque post repris en story", en: "each post reused as a story" },
          true,
          true,
        ],
      },
      {
        id: "reseaux",
        label: {
          fr: "Publication sur tous vos réseaux",
          en: "Posting on all your networks",
        },
        cells: [true, true, true],
      },
      {
        id: "pages",
        label: {
          fr: "Création de vos pages offerte",
          en: "Your pages created for free",
        },
        cells: [true, true, true],
      },
      {
        id: "validation",
        label: {
          fr: "Chaque post validé par vous avant publication",
          en: "Every post approved by you before it is published",
        },
        cells: [true, true, true],
      },
      {
        id: "rapport",
        label: { fr: "Rapport mensuel", en: "Monthly report" },
        cells: [false, true, true],
      },
      {
        id: "commentaires",
        label: { fr: "Réponses aux commentaires", en: "Replies to comments" },
        cells: [false, false, true],
      },
      {
        id: "priorite",
        label: { fr: "Traitement prioritaire", en: "Priority handling" },
        cells: [false, false, true],
      },
    ],
  },
} as const satisfies Record<ComparisonGroupId, ComparisonGroup>;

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
    oneOff: "une fois",
    perPage: "par page",
    perMonth: "/mois",
    perYear: "/an",
    minimum: "minimum",
  },
  en: {
    from: "from",
    quote: "quote-based",
    oneOff: "one-off",
    perPage: "per page",
    perMonth: "/month",
    perYear: "/year",
    minimum: "minimum",
  },
} as const satisfies Record<SiteLocale, Record<string, string>>;

/** Montant par mois prêt à afficher : FR « 360 €/mois », EN « €360/month ». */
export function formatPerMonth(cents: number, locale: SiteLocale): string {
  return `${formatEuro(cents, locale)}${PRICE_WORDS[locale].perMonth}`;
}

/** Les trois morceaux d'un prix, pour afficher le montant plus gros que le reste. */
export interface OfferPriceParts {
  /** Avant le montant : « à partir de ». */
  prefix?: string;
  /** Le montant, ou « sur devis ». */
  amount: string;
  /** Après le montant : « /mois », « /an », « par page », « /mois minimum ». */
  suffix?: string;
}

/**
 * Même prix et mêmes mots que `formatOfferPrice`, en morceaux. Le suffixe se
 * colle au montant quand il commence par « / », sinon une espace les sépare.
 */
export function offerPriceParts(
  id: OfferId,
  locale: SiteLocale,
  billing: "monthly" | "annual" = "monthly"
): OfferPriceParts {
  const offer: OfferDefinition = OFFERS[id];
  const words = PRICE_WORDS[locale];

  if (offer.billing === "quote" || offer.amountCents === null) {
    return { amount: words.quote };
  }

  const amount = offer.amountCents;

  switch (offer.billing) {
    case "once":
      return {
        ...(offer.fromPrice ? { prefix: words.from } : {}),
        amount: formatEuro(amount, locale),
        ...(offer.oneOff ? { suffix: words.oneOff } : {}),
      };
    case "per-page":
      return { amount: formatEuro(amount, locale), suffix: words.perPage };
    case "monthly":
      if (billing === "annual" && offer.annualAllowed) {
        return {
          amount: formatEuro(annualTotalCents(amount), locale),
          suffix: words.perYear,
        };
      }
      return {
        amount: formatEuro(amount, locale),
        suffix: offer.minimum
          ? `${words.perMonth} ${words.minimum}`
          : words.perMonth,
      };
  }
}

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
    case "once": {
      const once = offer.fromPrice
        ? `${words.from} ${formatEuro(amount, locale)}`
        : formatEuro(amount, locale);
      return offer.oneOff ? `${once} ${words.oneOff}` : once;
    }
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
