import type { LocalizedText, SiteLocale } from "@/i18n/locale";

export interface SeoGeoPageContent {
  eyebrow: LocalizedText;
  title: LocalizedText;
  intro: LocalizedText;
  importanceTitle: LocalizedText;
  importanceParagraphs: Record<SiteLocale, string[]>;
  primaryCta: LocalizedText;
  optimizationTitle: LocalizedText;
  optimizationParagraphs: Record<SiteLocale, string[]>;
  secondaryCta: LocalizedText;
}

export const seoGeoPageContent: SeoGeoPageContent = {
  eyebrow: {
    fr: "SEO + GEO",
    en: "SEO + GEO",
  },
  title: {
    fr: "Comprendre le référencement naturel et ce qu’un site doit faire pour rester visible.",
    en: "Understand SEO and what a website must do to stay visible.",
  },
  intro: {
    fr: "Le référencement naturel reste une base essentielle dès qu’un site doit être trouvé au bon moment. Pour une PME, un indépendant ou une activité locale, un site n’a de valeur que s’il est compréhensible par Google, accessible à l’indexation et assez clair pour répondre à une intention de recherche réelle.",
    en: "SEO remains an essential foundation whenever a website needs to be found at the right moment. For a company, a freelancer or a local business, a website is only worth something if Google can understand it, index it and match it to a real search intent.",
  },
  importanceTitle: {
    fr: "Pourquoi le référencement naturel reste décisif",
    en: "Why SEO is still decisive",
  },
  importanceParagraphs: {
    fr: [
      "Un bon référencement naturel permet à votre activité d’apparaître quand un prospect formule déjà un besoin. Cette visibilité est précieuse parce qu’elle ne dépend pas uniquement d’une campagne payante ou d’une publication ponctuelle\u00a0: elle s’appuie sur la structure du site, la qualité des pages et la clarté de l’information proposée.",
      "Dans la pratique, cela signifie qu’un site bien pensé continue de travailler pour vous après sa mise en ligne. Il peut renforcer votre crédibilité, capter des recherches qualifiées et donner à Google des signaux cohérents sur votre activité, vos services et vos pages clés.",
    ],
    en: [
      "Good SEO lets your business show up when a prospect is already voicing a need. This visibility is valuable because it doesn't depend solely on a paid campaign or a one-off post: it rests on the structure of the website, the quality of its pages and the clarity of the information you provide.",
      "In practice, this means a well-designed website keeps working for you after launch. It can strengthen your credibility, capture qualified searches and give Google consistent signals about your business, your services and your key pages.",
    ],
  },
  primaryCta: {
    fr: "En lire plus sur notre blog",
    en: "Read more on our blog",
  },
  optimizationTitle: {
    fr: "Ce qu’un site doit avoir pour être vraiment optimisé",
    en: "What a website needs to be truly optimized",
  },
  optimizationParagraphs: {
    fr: [
      "Un site réellement optimisé repose sur plusieurs éléments qui se renforcent entre eux\u00a0: des pages utiles, une hiérarchie claire, des titres compréhensibles, des contenus rédigés pour répondre à de vraies questions, un maillage interne logique et une base technique propre. Une sitemap bien tenue et des pages indexables aident ensuite Google à explorer le site plus proprement.",
      "Aujourd’hui, cette logique sert aussi les interfaces IA. Quand un contenu est clair, bien structuré, contextuel et appuyé par des signaux cohérents, il devient plus facile à reprendre dans des réponses générées, des aperçus enrichis ou des recommandations. C’est là que SEO et GEO se rejoignent concrètement.",
    ],
    en: [
      "A truly optimized website rests on several elements that reinforce each other: useful pages, a clear hierarchy, understandable headings, content written to answer real questions, logical internal linking and a clean technical foundation. A well-maintained sitemap and indexable pages then help Google crawl the website more cleanly.",
      "Today, this same logic also serves AI interfaces. When content is clear, well structured, contextual and backed by consistent signals, it becomes easier to pick up in generated answers, rich previews or recommendations. That is where SEO and GEO concretely meet.",
    ],
  },
  secondaryCta: {
    fr: "En lire plus sur notre blog",
    en: "Read more on our blog",
  },
};

