import type { LocalizedText } from "@/i18n/locale";

/**
 * Textes de l'accueil. Les réalisations à la une viennent de
 * `content/realisations/` (champ `aLaUne`).
 */

/**
 * H1 de l'accueil, sous la navigation. Repris sur l'image de partage
 * (`src/lib/og-image.tsx`).
 */
export const heroTagline: LocalizedText = {
  fr: "On relie tout votre business",
  en: "We connect your whole business",
};

/** Flèche du premier écran (nom lu par les lecteurs d'écran). */
export const heroScroll: LocalizedText = {
  fr: "Découvrir la suite",
  en: "See what comes next",
};

/** Les scènes qui portent un texte, dans l'ordre de lecture. */
export type StoryPanelId = "sphere" | "shop" | "crm" | "ads";

/**
 * L'histoire racontée au défilement : un titre et une ligne par scène. L'onde
 * de choc n'a pas de texte. Les moments d'apparition sont dans
 * `src/components/scene/home/timeline.ts`.
 */
export const story: {
  id: StoryPanelId;
  title: LocalizedText;
  text: LocalizedText;
}[] = [
  {
    id: "sphere",
    title: {
      fr: "Intégrez l'IA dans votre business",
      en: "Bring AI into your business",
    },
    text: {
      fr: "Automatisations, workflows et intégrations sur mesure.",
      en: "Custom automations, workflows and integrations.",
    },
  },
  {
    id: "shop",
    title: { fr: "Site internet", en: "Website" },
    text: {
      fr: "Vitrine, boutique, catalogue, web app.",
      en: "Showcase, online store, catalog, web app.",
    },
  },
  {
    id: "crm",
    title: { fr: "Back-office et CRM", en: "Back office and CRM" },
    text: {
      fr: "Base de données, gestion, logistique, automatisations.",
      en: "Database, management, logistics, automations.",
    },
  },
  {
    id: "ads",
    title: {
      fr: "Toutes vos pubs, automatisées",
      en: "All your ads, automated",
    },
    text: {
      fr: "Campagnes payantes, SMS, mails et réseaux sociaux.",
      en: "Paid campaigns, text messages, emails and social media.",
    },
  },
];

/**
 * Les images fixes de l'histoire, montrées quand la scène 3D ne l'est pas
 * (animations réduites, pas de 3D). Tirées de la vraie scène et rangées dans
 * `public/accueil/`. `localized` : du texte apparaît dans l'image.
 */
export const storyStills: Record<
  StoryPanelId | "wave",
  { file: string; localized: boolean; alt: LocalizedText }
> = {
  sphere: {
    file: "sphere",
    localized: false,
    alt: {
      fr: "Une sphère de verre dans laquelle un fil lumineux s'enroule en pelote.",
      en: "A glass sphere with a glowing thread wound into a ball inside.",
    },
  },
  shop: {
    file: "boutique",
    localized: true,
    alt: {
      fr: "Un ordinateur affiche le site vitrine d'un paysagiste, avec « Site vitrine » écrit en grand ; un téléphone affiche une boutique en ligne.",
      en: "A computer shows a garden designer's showcase website, with “Showcase website” in large letters; a phone shows an online store.",
    },
  },
  crm: {
    file: "crm",
    localized: true,
    alt: {
      fr: "Un back-office : la liste des commandes avec leur état, et le nombre de commandes en attente.",
      en: "A back office: the list of orders with their status, and the number of pending orders.",
    },
  },
  ads: {
    file: "pubs",
    localized: true,
    alt: {
      fr: "Un téléphone affiche des ventes en hausse, relié par des fils à Instagram, TikTok, Google Ads, Meta, LinkedIn et Muse.",
      en: "A phone shows rising sales, wired to Instagram, TikTok, Google Ads, Meta, LinkedIn and Muse.",
    },
  },
  wave: {
    file: "reseau",
    localized: true,
    alt: {
      fr: "Au centre, la sphère envoie une onde de lumière vers le site, le tableau des pubs et les réseaux : tout est relié.",
      en: "At the center, the sphere sends a wave of light to the website, the ads dashboard and the networks: everything is connected.",
    },
  },
};

/** Dernier écran : le S, le titre, les deux boutons. */
export const finale: { title: LocalizedText; whatsapp: LocalizedText } = {
  title: { fr: "Réservez votre appel", en: "Book your call" },
  whatsapp: { fr: "Écrire sur WhatsApp", en: "Message us on WhatsApp" },
};

/** Ce que fait Sitekept, en clair. Publié dans `/llms.txt`, pas sur l'accueil. */
export const whatWeBuild: {
  title: LocalizedText;
  items: {
    id: "crm" | "ia" | "pubs" | "sites";
    title: LocalizedText;
    text: LocalizedText;
    /** Chemin français. */
    link: { href: string; label: LocalizedText };
  }[];
} = {
  title: { fr: "Ce qu'on construit", en: "What we build" },
  items: [
    {
      id: "crm",
      title: { fr: "Votre CRM", en: "Your CRM" },
      text: {
        fr: "Demandes, devis, calendrier, messages : tout au même endroit, dans un outil construit autour de votre façon de travailler.",
        en: "Requests, quotes, calendar, messages: everything in one place, in a tool built around the way you work.",
      },
      link: {
        href: "/services/crm-back-office",
        label: {
          fr: "Voir l'offre CRM sur mesure",
          en: "See the custom CRM offer",
        },
      },
    },
    {
      id: "ia",
      title: { fr: "L'IA dans vos outils", en: "AI in your tools" },
      text: {
        fr: "On la branche là où elle fait gagner du temps : trier, résumer, préparer une réponse. Votre équipe garde la main.",
        en: "We plug it in where it saves time: sorting, summarizing, drafting a reply. Your team stays in charge.",
      },
      link: {
        href: "/services/ia-automatisation",
        label: {
          fr: "Voir l'offre IA",
          en: "See the AI offer",
        },
      },
    },
    {
      id: "pubs",
      title: { fr: "Vos pubs", en: "Your ads" },
      text: {
        fr: "On crée les campagnes, on les relie à vos outils et on regarde quelles annonces amènent de vraies demandes.",
        en: "We create the campaigns, connect them to your tools and look at which ads bring in real requests.",
      },
      link: {
        href: "/services/reseaux-sociaux-publicite",
        label: { fr: "Voir l'offre publicité", en: "See the ads offer" },
      },
    },
    {
      id: "sites",
      title: { fr: "Vos sites et applications", en: "Your websites and apps" },
      text: {
        fr: "Du site d'un cabinet à l'application web utilisée tous les jours. Rapides, clairs, faciles à trouver.",
        en: "From a practice's website to a web app used every day. Fast, clear, easy to find.",
      },
      link: {
        href: "/services/site-internet",
        label: { fr: "Voir l'offre site internet", en: "See the website offer" },
      },
    },
  ],
};

export const featuredWork: {
  title: LocalizedText;
  text: LocalizedText;
  link: LocalizedText;
} = {
  title: { fr: "Déjà au travail", en: "Already at work" },
  text: {
    fr: "Quelques projets livrés, et un en cours.",
    en: "A few delivered projects, and one in progress.",
  },
  link: { fr: "Toutes les réalisations", en: "All our work" },
};

export const method: {
  title: LocalizedText;
  steps: { title: LocalizedText; text: LocalizedText }[];
} = {
  title: { fr: "Comment on travaille", en: "How we work" },
  steps: [
    {
      title: { fr: "On analyse", en: "We analyze" },
      text: {
        fr: "On regarde comment vous travaillez aujourd'hui, ce qui prend du temps et ce qui se perd. On vous dit ce qui vaut la peine d'être construit, et ce qui ne le vaut pas.",
        en: "We look at how you work today, what takes time and what gets lost. We tell you what is worth building, and what is not.",
      },
    },
    {
      title: { fr: "On construit", en: "We build" },
      text: {
        fr: "On développe l'outil, on vous le montre en cours de route et on l'ajuste avec les gens qui vont s'en servir.",
        en: "We develop the tool, show it to you along the way and adjust it with the people who will use it.",
      },
    },
    {
      title: { fr: "On suit", en: "We follow up" },
      text: {
        fr: "Une fois en service, on regarde ce qui marche, on corrige et on fait évoluer l'outil avec votre activité.",
        en: "Once it is in use, we look at what works, fix what does not and develop the tool along with your business.",
      },
    },
  ],
};
