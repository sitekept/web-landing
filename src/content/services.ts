import type { LocalizedText } from "@/i18n/locale";
import { OFFERS, SERVICE_PATHS, type OfferId, type ServiceId } from "@/content/pricing";

/**
 * Registre des 4 services : la source du menu, du pied de page, de `/offres`,
 * du sitemap, de `llms.txt` et des pages service.
 *
 * Données pures, sans React ni lecture de fichier : importable côté client.
 * Le contenu de chaque page est à part, dans `src/content/services/<id>.tsx`.
 * Les clés d'articles sont contrôlées au build par
 * `src/lib/content/service-articles.ts` : une clé inconnue arrête le build.
 */

/** Dessin de la bannière (`src/components/site/service-banner/`). */
export type ServiceBannerKind = "laptop" | "panels" | "sphere" | "phone";

export interface ServiceDefinition {
  id: ServiceId;
  /** Libellé court : menu, pied de page, fil d'Ariane. */
  label: LocalizedText;
  /** Une phrase : menu déroulant, `/offres`, `llms.txt`. */
  description: LocalizedText;
  /** Chemin français ; l'anglais vient de la table des chemins. */
  path: string;
  /** Segment d'adresse par langue (`/services/<slug>`, `/en/services/<slug>`). */
  slug: LocalizedText;
  banner: ServiceBannerKind;
  /** Service suivant, pour la phrase de maillage en bas de page. */
  next: ServiceId;
  /** Offre de `pricing.ts` dont le prix résume le service. */
  mainOffer: OfferId;
  /**
   * Slugs français de `content/blog/fr/` pour le bloc « À lire aussi » : les
   * articles du service d'abord, puis le plus proche des autres services.
   */
  articles: readonly [string, string, string];
}

export const SERVICES = {
  "site-internet": {
    id: "site-internet",
    label: { fr: "Site internet", en: "Website" },
    description: {
      fr: "Un site de 5 pages, rapide, à votre nom, pensé pour être trouvé.",
      en: "A fast 5-page website, in your name, built to be found.",
    },
    path: SERVICE_PATHS["site-internet"],
    slug: { fr: "site-internet", en: "website" },
    banner: "laptop",
    next: "crm-back-office",
    mainOffer: "site",
    articles: [
      "louer-ou-posseder-son-site-internet",
      "site-internet-dentiste-ce-que-l-on-peut-publier",
      "site-restaurant-menu-prix-allergenes",
    ],
  },
  "crm-back-office": {
    id: "crm-back-office",
    label: { fr: "CRM / back-office", en: "CRM / back office" },
    description: {
      fr: "Contacts, demandes, devis et agenda réunis dans un outil construit pour vous.",
      en: "Contacts, requests, quotes and calendar in one tool built for you.",
    },
    path: SERVICE_PATHS["crm-back-office"],
    slug: { fr: "crm-back-office", en: "crm-back-office" },
    banner: "panels",
    next: "ia-automatisation",
    mainOffer: "site-crm",
    articles: [
      "quand-passer-a-un-crm",
      "contenu-crm-independant-tpe",
      // Le plus proche des autres : l'IA reliée au CRM.
      "ia-concretement-tpe",
    ],
  },
  "ia-automatisation": {
    id: "ia-automatisation",
    label: { fr: "IA et automatisation", en: "AI and automation" },
    description: {
      fr: "L'IA branchée sur vos outils, là où elle vous fait gagner du temps.",
      en: "AI plugged into your tools, where it saves you time.",
    },
    path: SERVICE_PATHS["ia-automatisation"],
    slug: { fr: "ia-automatisation", en: "ai-automation" },
    banner: "sphere",
    next: "reseaux-sociaux-publicite",
    mainOffer: "ia",
    articles: [
      "ia-concretement-tpe",
      "automatiser-sans-perdre-la-main",
      // Le plus proche des autres : le CRM, que l'IA vient compléter.
      "quand-passer-a-un-crm",
    ],
  },
  "reseaux-sociaux-publicite": {
    id: "reseaux-sociaux-publicite",
    label: { fr: "Réseaux et pubs", en: "Social media and ads" },
    description: {
      fr: "Vos publications et vos publicités, préparées, validées par vous, suivies chaque mois.",
      en: "Your posts and your ads, prepared, approved by you, tracked every month.",
    },
    path: SERVICE_PATHS["reseaux-sociaux-publicite"],
    slug: { fr: "reseaux-sociaux-publicite", en: "social-media-ads" },
    banner: "phone",
    next: "site-internet",
    mainOffer: "contenus-essentiel",
    articles: [
      "publier-regulierement-sur-les-reseaux",
      "budget-publicite-en-ligne",
      // Le plus proche des autres : la validation humaine avant publication.
      "automatiser-sans-perdre-la-main",
    ],
  },
} as const satisfies Record<ServiceId, ServiceDefinition>;

/** Ordre du menu et du pied de page. */
export const SERVICE_IDS = Object.keys(SERVICES) as ServiceId[];

export const SERVICE_LIST: ServiceDefinition[] = SERVICE_IDS.map(
  (id) => SERVICES[id]
);

export function getService(id: ServiceId): ServiceDefinition {
  return SERVICES[id];
}

/** Service à partir du segment d'adresse, dans la langue de la page. */
export function getServiceBySlug(
  slug: string,
  locale: keyof LocalizedText
): ServiceDefinition | undefined {
  return SERVICE_LIST.find((service) => service.slug[locale] === slug);
}

/** Offres de `pricing.ts` rattachées à un service, dans l'ordre du fichier. */
export function getServiceOfferIds(id: ServiceId): OfferId[] {
  return (Object.keys(OFFERS) as OfferId[]).filter(
    (offerId) => OFFERS[offerId].service === id
  );
}
