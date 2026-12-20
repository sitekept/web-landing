import type { LocalizedText, SiteLocale } from "@/i18n/locale";

export interface FaqItem {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
}

export interface ListingPageCopy {
  eyebrow: LocalizedText;
  title: LocalizedText;
  description: LocalizedText;
}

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

export const faqItems: FaqItem[] = [
  {
    id: "subscription",
    question: {
      fr: "Est-ce qu'il y a un abonnement obligatoire ?",
      en: "Is a subscription mandatory?",
    },
    answer: {
      fr: "Non. L'offre est pensée pour vendre un site, pas une dépendance. Les frais incompressibles comme l'hébergement ou le domaine peuvent exister selon le contexte, mais Sitekept n'impose pas un abonnement mensuel pour conserver votre site.",
      en: "No. The offer is designed to sell a website, not a dependency. Unavoidable costs such as hosting or the domain name may apply depending on the context, but Sitekept doesn't require a monthly subscription to keep your website.",
    },
  },
  {
    id: "ownership",
    question: {
      fr: "Est-ce que je possède vraiment le site ?",
      en: "Do I really own the website?",
    },
    answer: {
      fr: "Oui. Le site, sa structure et ses contenus vous appartiennent. Nous livrons un actif que vous pouvez garder, faire évoluer et reprendre sans blocage artificiel.",
      en: "Yes. The website, its structure and its content belong to you. We deliver an asset you can keep, develop further and take over without any artificial roadblocks.",
    },
  },
  {
    id: "launch",
    question: {
      fr: "Qui gère la mise en ligne ?",
      en: "Who handles the launch?",
    },
    answer: {
      fr: "Sitekept gère le déploiement, la configuration du domaine et la mise en ligne. Le but est que vous n'ayez pas à manipuler la partie technique.",
      en: "Sitekept handles deployment, domain name configuration and the launch. The goal is that you never have to deal with the technical side.",
    },
  },
  {
    id: "domain",
    question: {
      fr: "Le nom de domaine est-il inclus ?",
      en: "Is the domain included?",
    },
    answer: {
      fr: "Oui, le nom de domaine est offert pendant la première année sur l'offre d'entrée. Nous cadrons ensuite avec vous le renouvellement et la gestion future.",
      en: "Yes, the domain name is free for the first year with the entry offer. We then work out renewal and future management with you.",
    },
  },
  {
    id: "timing",
    question: {
      fr: "Combien de temps faut-il pour être en ligne ?",
      en: "How long does it take to go live?",
    },
    answer: {
      fr: "Pour les projets qui entrent dans le cadre de l'offre, la promesse commerciale reste une mise en ligne en 48h. Si le besoin dépasse ce cadre, nous vous l'annonçons avant de démarrer.",
      en: "For projects that fit within the offer, the commercial promise remains a 48-hour launch. If your needs go beyond that scope, we tell you before we start.",
    },
  },
  {
    id: "seo-geo",
    question: {
      fr: "Le site est-il vraiment pensé pour la visibilité SEO et GEO ?",
      en: "Is the website really designed for SEO and GEO visibility?",
    },
    answer: {
      fr: "Oui. Nous structurons les pages pour charger vite, être claires pour Google et rester faciles à citer dans les interfaces IA. Le SEO et le GEO sont des bénéfices intégrés à l'offre, pas une option ajoutée ensuite.",
      en: "Yes. We structure pages to load fast, be clear to Google and stay easy to cite in AI interfaces. SEO and GEO are benefits built into the offer, not an option added afterward.",
    },
  },
];

export const templatesPageCopy: ListingPageCopy = {
  eyebrow: {
    fr: "Galerie publique",
    en: "Public gallery",
  },
  title: {
    fr: "Templates prêts à adapter à votre activité.",
    en: "Templates ready to adapt to your business.",
  },
  description: {
    fr: "Cette sélection publique vous donne plusieurs points de départ. Vous choisissez un style, nous adaptons les contenus, les sections, le ton et les détails commerciaux à votre activité.",
    en: "This public selection gives you several starting points. You choose a style, and we adapt the content, sections, tone and commercial details to your business.",
  },
};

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
    en: "SEO remains an essential foundation whenever a website needs to be found at the right moment. For a small business, a freelancer or a local business, a website is only worth something if Google can understand it, index it and match it to a real search intent.",
  },
  importanceTitle: {
    fr: "Pourquoi le référencement naturel reste décisif",
    en: "Why SEO is still decisive",
  },
  importanceParagraphs: {
    fr: [
      "Un bon référencement naturel permet à votre activité d’apparaître quand un prospect formule déjà un besoin. Cette visibilité est précieuse parce qu’elle ne dépend pas uniquement d’une campagne payante ou d’une publication ponctuelle : elle s’appuie sur la structure du site, la qualité des pages et la clarté de l’information proposée.",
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
      "Un site réellement optimisé repose sur plusieurs éléments qui se renforcent entre eux : des pages utiles, une hiérarchie claire, des titres compréhensibles, des contenus rédigés pour répondre à de vraies questions, un maillage interne logique et une base technique propre. Une sitemap bien tenue et des pages indexables aident ensuite Google à explorer le site plus proprement.",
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

