import { ROUTES } from "@/config/site";
import type { ServiceId } from "@/content/pricing";
import type { LocalizedText, SiteLocale } from "@/i18n/locale";

/**
 * Maillage entre les ensembles du site : FAQ, services, blog, Tarifs,
 * Conditions de vente et Réalisations.
 *
 * Données pures. Les chemins sont français, ancre comprise : `linkLocalizer`
 * les traduit. Les ancres visées existent : thèmes de `src/content/faq.tsx`,
 * sections de `src/content/conditions-de-vente.tsx`, sections de la page
 * Tarifs, articles de `content/blog/fr/` (contrôlés par
 * `src/lib/content/service-articles.ts`).
 *
 * Les textes d'ancre des gabarits (articles, fiches) ont plusieurs formulations
 * : une même phrase ne revient pas sur plus de cinq pages pour une même
 * destination.
 */

export interface CrossLink {
  /** Chemin français, ancre comprise. */
  to: string;
  label: LocalizedText;
}

const NBSP = "\u00a0";

/** Cibles propres à chaque service. */
export const SERVICE_TARGETS: Record<
  ServiceId,
  {
    /** Thème de `/faq`. */
    faqTheme: string;
    /** Section des Conditions de vente. */
    conditions: string;
    /** Section de la page Tarifs. */
    pricing: string;
  }
> = {
  "site-internet": { faqTheme: "site-internet", conditions: "site-internet", pricing: "sites" },
  "crm-back-office": { faqTheme: "crm", conditions: "site-crm", pricing: "sites" },
  "ia-automatisation": { faqTheme: "ia", conditions: "ia-automatisation", pricing: "sites" },
  "reseaux-sociaux-publicite": { faqTheme: "reseaux-pubs", conditions: "reseaux", pricing: "reseaux" },
};

export function faqTheme(theme: string): string {
  return `${ROUTES.faq}#${theme}`;
}

export function conditionsSection(section: string): string {
  return `${ROUTES.conditions}#${section}`;
}

function article(key: string): string {
  return `${ROUTES.blog}/${key}`;
}

/** Une formulation parmi plusieurs, par position : réparties à parts égales. */
export function pickVariant<T>(variants: readonly T[], index: number): T {
  return variants[((index % variants.length) + variants.length) % variants.length];
}

/** Titre du bloc de maillage, sur toutes les pages. */
export const FURTHER_TITLE: LocalizedText = {
  fr: "Pour aller plus loin",
  en: "Further reading",
};

/* -------------------------------------------------------------------------- */
/* Articles de blog : thème de FAQ, section des Conditions, Réalisations.      */
/* -------------------------------------------------------------------------- */

const BLOG_FAQ: Record<ServiceId, readonly LocalizedText[]> = {
  "site-internet": [
    { fr: "Les questions fréquentes sur le site internet", en: "Frequently asked questions about websites" },
    { fr: "La FAQ consacrée aux sites internet", en: "The website section of our FAQ" },
    { fr: "Nos réponses sur la création d'un site", en: "Our answers on getting a website built" },
    { fr: "Ce qu'on nous demande le plus souvent sur les sites", en: "What people ask us most about websites" },
  ],
  "crm-back-office": [
    { fr: "Les questions fréquentes sur le CRM", en: "Frequently asked questions about CRMs" },
    { fr: "La FAQ consacrée au CRM et au back-office", en: "The CRM and back office section of our FAQ" },
  ],
  "ia-automatisation": [
    { fr: "Les questions fréquentes sur l'IA", en: "Frequently asked questions about AI" },
    { fr: "La FAQ consacrée à l'IA et à l'automatisation", en: "The AI and automation section of our FAQ" },
  ],
  "reseaux-sociaux-publicite": [
    { fr: "Les questions fréquentes sur les réseaux et la publicité", en: "Frequently asked questions about social media and ads" },
    { fr: "La FAQ consacrée aux réseaux sociaux et aux pubs", en: "The social media and advertising section of our FAQ" },
  ],
};

const BLOG_CONDITIONS: Record<ServiceId, readonly LocalizedText[]> = {
  "site-internet": [
    { fr: "Les conditions de vente de l'offre site internet", en: "The terms of sale for the website offer" },
    { fr: "Ce que prévoient les conditions de vente pour un site", en: "What our terms of sale say about a website" },
    { fr: "Le détail de l'offre site dans nos conditions", en: "The website offer as set out in our terms" },
    { fr: "Délai, pages et domaine dans les conditions de vente", en: "Timeline, pages and domain in our terms of sale" },
  ],
  "crm-back-office": [
    { fr: "Les conditions de vente de l'offre Site + CRM", en: "The terms of sale for the Website + CRM offer" },
    { fr: "Ce que prévoient nos conditions pour un CRM", en: "What our terms say about a CRM" },
  ],
  "ia-automatisation": [
    { fr: "Les conditions de vente de l'IA et de l'automatisation", en: "The terms of sale for AI and automation" },
    { fr: "Ce que prévoient nos conditions pour un projet d'IA", en: "What our terms say about an AI project" },
  ],
  "reseaux-sociaux-publicite": [
    { fr: "Les conditions de vente des réseaux et des pubs", en: "The terms of sale for social media and ads" },
    { fr: "Ce que prévoient nos conditions pour les réseaux et les pubs", en: "What our terms say about social media and ads" },
  ],
};

const BLOG_WORK: readonly LocalizedText[] = [
  { fr: "Les projets menés par l'agence", en: "Projects the agency has worked on" },
  { fr: "Des exemples de sites et d'outils construits par Sitekept", en: "Examples of websites and tools built by Sitekept" },
  { fr: "Nos réalisations, projet par projet", en: "Our work, project by project" },
  { fr: "Ce qu'on a construit pour d'autres entreprises", en: "What we have built for other businesses" },
  { fr: "Les réalisations de Sitekept", en: "Sitekept's portfolio" },
];

/**
 * Liens ajoutés au bloc « Pour aller plus loin » d'un article, d'après son
 * service. `serviceIndex` : position de l'article parmi ceux de son service ;
 * `index` : position parmi tous les articles (ordre des slugs français).
 * Un article sur la publicité vise la section `pubs` des Conditions.
 */
export function blogCrossLinks(
  service: ServiceId,
  motsCles: readonly string[],
  serviceIndex: number,
  index: number
): CrossLink[] {
  const targets = SERVICE_TARGETS[service];
  const conditions = motsCles.includes("publicite") ? "pubs" : targets.conditions;

  return [
    { to: faqTheme(targets.faqTheme), label: pickVariant(BLOG_FAQ[service], serviceIndex) },
    { to: conditionsSection(conditions), label: pickVariant(BLOG_CONDITIONS[service], serviceIndex) },
    { to: ROUTES.work, label: pickVariant(BLOG_WORK, index) },
  ];
}

/* -------------------------------------------------------------------------- */
/* Page Tarifs.                                                                */
/* -------------------------------------------------------------------------- */

export const PRICING_LINKS: { title: LocalizedText; links: CrossLink[] } = {
  title: FURTHER_TITLE,
  links: [
    {
      to: faqTheme("paiement"),
      label: { fr: "Les questions sur les prix et le paiement", en: "Questions about pricing and payment" },
    },
    {
      to: ROUTES.offers,
      label: { fr: "Voir les offres par métier", en: "See the offers by trade" },
    },
    {
      to: ROUTES.work,
      label: { fr: "Voir les réalisations de l'agence", en: "See the agency's work" },
    },
  ],
};

/** Un article par famille d'offres. */
export const PRICING_GUIDES: { title: LocalizedText; links: CrossLink[] } = {
  title: { fr: "Un guide par offre", en: "A guide for each offer" },
  links: [
    {
      to: article("louer-ou-posseder-son-site-internet"),
      label: {
        fr: `Site${NBSP}: acheter ou louer, ce que coûte un abonnement`,
        en: "Website: buying versus renting, what a subscription costs",
      },
    },
    {
      to: article("contenu-crm-independant-tpe"),
      label: {
        fr: `CRM${NBSP}: ce qu'il doit contenir pour une TPE`,
        en: "CRM: what it should contain for a micro-business",
      },
    },
    {
      to: article("ia-concretement-tpe"),
      label: {
        fr: `IA${NBSP}: six usages concrets dans une TPE`,
        en: "AI: six practical uses in a micro-business",
      },
    },
    {
      to: article("budget-publicite-en-ligne"),
      label: {
        fr: `Pubs${NBSP}: fixer son budget et savoir qui paie quoi`,
        en: "Ads: setting a budget and knowing who pays for what",
      },
    },
  ],
};

/* -------------------------------------------------------------------------- */
/* Conditions de vente.                                                        */
/* -------------------------------------------------------------------------- */

export const CONDITIONS_LINKS: CrossLink[] = [
  { to: faqTheme("delais"), label: { fr: "Les questions sur les délais", en: "Questions about timelines" } },
  { to: faqTheme("paiement"), label: { fr: "Les questions sur le paiement", en: "Questions about payment" } },
  {
    to: faqTheme("propriete"),
    label: { fr: "Les questions sur ce qui vous appartient", en: "Questions about what belongs to you" },
  },
  {
    to: article("comment-se-passe-la-livraison-d-un-site-web-chez-sitekept"),
    label: { fr: "Comment se déroule la livraison d'un site", en: "How a website delivery unfolds" },
  },
  { to: ROUTES.work, label: { fr: "Voir des projets menés par Sitekept", en: "See projects carried out by Sitekept" } },
];

/* -------------------------------------------------------------------------- */
/* Réalisations : la liste et les fiches.                                      */
/* -------------------------------------------------------------------------- */

export const WORK_LIST_LINKS: CrossLink[] = [
  { to: ROUTES.pricing, label: { fr: "Le prix de chaque offre", en: "The price of each offer" } },
  { to: ROUTES.faq, label: { fr: "Les questions fréquentes, classées par thème", en: "Frequently asked questions, by topic" } },
  {
    to: ROUTES.conditions,
    label: {
      fr: `Délais, paiement et contenu des offres${NBSP}: les conditions de vente`,
      en: "Timelines, payment and what each offer includes: the terms of sale",
    },
  },
  {
    to: article("comment-se-passe-la-livraison-d-un-site-web-chez-sitekept"),
    label: { fr: "Ce que reçoit un client à la livraison", en: "What a client receives on delivery" },
  },
];

/** Liens d'une fiche, d'après le premier service du projet. */
const WORK_ITEM_LINKS: Record<ServiceId, CrossLink[]> = {
  "site-internet": [
    { to: `${ROUTES.pricing}#sites`, label: { fr: "Le prix d'un site internet", en: "What a website costs" } },
    { to: faqTheme("site-internet"), label: { fr: "Les questions sur le site internet", en: "Questions about websites" } },
    {
      to: conditionsSection("site-internet"),
      label: { fr: "L'offre site internet dans les conditions de vente", en: "The website offer in the terms of sale" },
    },
    {
      to: article("louer-ou-posseder-son-site-internet"),
      label: { fr: "Pourquoi posséder son site plutôt que le louer", en: "Why own your website rather than rent it" },
    },
  ],
  "crm-back-office": [
    { to: `${ROUTES.pricing}#sites`, label: { fr: "Le prix d'un site avec CRM", en: "What a website with a CRM costs" } },
    { to: faqTheme("crm"), label: { fr: "Les questions sur le CRM", en: "Questions about CRMs" } },
    {
      to: conditionsSection("site-crm"),
      label: { fr: "L'offre Site + CRM dans les conditions de vente", en: "The Website + CRM offer in the terms of sale" },
    },
    {
      to: article("quand-passer-a-un-crm"),
      label: { fr: "Les signes qu'il est temps de passer à un CRM", en: "The signs it is time to switch to a CRM" },
    },
  ],
  "ia-automatisation": [
    { to: `${ROUTES.pricing}#sites`, label: { fr: "Comment l'IA est chiffrée", en: "How AI projects are priced" } },
    { to: faqTheme("ia"), label: { fr: "Les questions sur l'IA", en: "Questions about AI" } },
    {
      to: conditionsSection("ia-automatisation"),
      label: { fr: "L'IA et l'automatisation dans les conditions de vente", en: "AI and automation in the terms of sale" },
    },
    {
      to: article("automatiser-sans-perdre-la-main"),
      label: { fr: "Les règles à fixer avant d'automatiser", en: "The rules to set before automating" },
    },
  ],
  "reseaux-sociaux-publicite": [
    { to: `${ROUTES.pricing}#reseaux`, label: { fr: "Le prix des réseaux et des pubs", en: "Social media and ads pricing" } },
    { to: faqTheme("reseaux-pubs"), label: { fr: "Les questions sur les réseaux et les pubs", en: "Questions about social media and ads" } },
    {
      to: conditionsSection("reseaux"),
      label: { fr: "Les réseaux sociaux dans les conditions de vente", en: "Social media in the terms of sale" },
    },
    {
      to: article("publier-regulierement-sur-les-reseaux"),
      label: { fr: "Publier régulièrement sans y passer ses soirées", en: "Posting regularly without losing your evenings" },
    },
  ],
};

export function workItemLinks(service: ServiceId): CrossLink[] {
  return WORK_ITEM_LINKS[service];
}

/* -------------------------------------------------------------------------- */
/* Pages service : FAQ du service et Réalisations.                             */
/* -------------------------------------------------------------------------- */

export const SERVICE_FAQ_LINK: Record<ServiceId, LocalizedText> = {
  "site-internet": { fr: "Toutes les questions sur le site internet", en: "All questions about websites" },
  "crm-back-office": { fr: "Toutes les questions sur le CRM et le back-office", en: "All questions about CRM and back office" },
  "ia-automatisation": { fr: "Toutes les questions sur l'IA et l'automatisation", en: "All questions about AI and automation" },
  "reseaux-sociaux-publicite": {
    fr: "Toutes les questions sur les réseaux sociaux et la publicité",
    en: "All questions about social media and advertising",
  },
};

/** Phrase de renvoi vers les Réalisations : texte avant, ancre, texte après. */
export const SERVICE_WORK_LINK: Record<
  ServiceId,
  Record<SiteLocale, { before: string; anchor: string; after: string }>
> = {
  "site-internet": {
    fr: { before: "Pour juger sur pièces, parcourez ", anchor: "les sites qu'on a déjà livrés", after: "." },
    en: { before: "To judge for yourself, browse ", anchor: "the websites we have already delivered", after: "." },
  },
  "crm-back-office": {
    fr: { before: "Pour voir à quoi ressemble un outil interne, regardez ", anchor: "les CRM et back-offices qu'on a construits", after: "." },
    en: { before: "To see what an internal tool looks like, take a look at ", anchor: "the CRMs and back offices we have built", after: "." },
  },
  "ia-automatisation": {
    fr: { before: "Pour un exemple concret, voyez ", anchor: "les projets d'IA et d'outils internes de l'agence", after: "." },
    en: { before: "For a concrete example, see ", anchor: "the agency's AI and internal tool projects", after: "." },
  },
  "reseaux-sociaux-publicite": {
    fr: { before: "Vos publications renvoient vers un site ou un outil\u00a0: ", anchor: "voyez ceux qu'on a construits", after: "." },
    en: { before: "Your posts send people to a website or a tool: ", anchor: "see the ones we have built", after: "." },
  },
};

/** Lien vers `/offres`, sous la liste des sites par métier. */
export const OFFERS_LINK: Record<SiteLocale, { before: string; anchor: string; after: string }> = {
  fr: { before: "Retrouvez aussi ", anchor: "toutes nos offres, par service et par métier", after: "." },
  en: { before: "See also ", anchor: "all our offers, by service and by trade", after: "." },
};

export const METIER_LIST_TITLE: LocalizedText = {
  fr: "Des sites par métier",
  en: "Websites by trade",
};
