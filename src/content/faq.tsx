import type { SiteLocale } from "@/i18n/locale";
import { buildTheme } from "./faq/build";
import { timelinesTheme, paymentTheme } from "./faq/delais-paiement";
import { getFaqFigures } from "./faq/figures";
import { aiTheme, socialTheme } from "./faq/ia-reseaux";
import { legalTheme, privacyTheme } from "./faq/juridique";
import { maintenanceTheme, ownershipTheme } from "./faq/maintenance-propriete";
import { seoTheme } from "./faq/seo-geo";
import { crmTheme, siteTheme } from "./faq/site-crm";
import type {
  FaqPageContent,
  FaqTheme,
  FaqThemeDefinition,
} from "./faq/types";

export type { FaqItem, FaqPageContent, FaqTheme } from "./faq/types";

/**
 * Contenu de la page FAQ (`/faq`, `/en/faq`), classé par thème.
 *
 * Les questions sont définies dans `src/content/faq/`, un fichier par groupe de
 * thèmes. Chaque question a un seul identifiant pour les deux langues : l'ancre
 * `#<thème>-<question>` est la même en français et en anglais.
 *
 * Quatre sources :
 *  - la FAQ qui existait déjà sur le site (`faqItems` de `site-content.ts` et
 *    la FAQ de la page Tarifs), sans ce qui n'a plus cours : le délai, le
 *    suivi, le nom de domaine offert et l'acompte ont été réécrits d'après les
 *    Conditions de vente ;
 *  - les Conditions de vente (`src/content/conditions-de-vente.tsx`) ;
 *  - les pages juridiques (mentions légales, confidentialité, conditions
 *    d'utilisation), reprises sans rien y ajouter : voir `faq/juridique.ts` ;
 *  - des questions pédagogiques, sans chiffre ni promesse de résultat.
 *
 * Aucun prix ni délai écrit à la main : tout vient de `src/content/pricing.ts`
 * (voir `faq/figures.ts`). `answer` et `answerText` sortent de la même
 * définition (`faq/build.tsx`) : le bloc JSON-LD `FAQPage` dit ce que dit la
 * page.
 */

/** Ordre de la page et du sommaire. */
const THEMES: FaqThemeDefinition[] = [
  siteTheme,
  crmTheme,
  aiTheme,
  socialTheme,
  timelinesTheme,
  paymentTheme,
  maintenanceTheme,
  ownershipTheme,
  seoTheme,
  legalTheme,
  privacyTheme,
];

const HEADER = {
  fr: {
    metaTitle: "FAQ : prix, délais, propriété, SEO, données | Sitekept",
    metaDescription:
      "Les réponses de Sitekept, classées par thème : site internet, CRM, IA, réseaux sociaux, délais, paiement, propriété du site, SEO et GEO, données personnelles.",
    h1: "Questions fréquentes",
    lead: "Les réponses aux questions qu'on entend le plus souvent, classées par thème\u00a0: services, délais, paiement, propriété, SEO et données personnelles.",
  },
  en: {
    metaTitle: "FAQ: pricing, timelines, ownership, SEO, data | Sitekept",
    metaDescription:
      "Sitekept's answers, sorted by topic: website, CRM, AI, social media, timelines, payment, website ownership, SEO and GEO, personal data.",
    h1: "Frequently asked questions",
    lead: "Answers to the questions we hear most often, sorted by topic: services, timelines, payment, ownership, SEO and personal data.",
  },
} as const satisfies Record<SiteLocale, Omit<FaqPageContent, "themes">>;

export function getFaqContent(locale: SiteLocale): FaqPageContent {
  const figures = getFaqFigures(locale);

  return {
    ...HEADER[locale],
    themes: THEMES.map((theme) => buildTheme(theme, locale, figures)),
  };
}

/** Les thèmes seuls, pour qui n'a pas besoin des textes d'en-tête. */
export function getFaqThemes(locale: SiteLocale): FaqTheme[] {
  return getFaqContent(locale).themes;
}
