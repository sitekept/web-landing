import type { LocalizedText } from "@/i18n/locale";

/**
 * Textes de l'accueil. Les réalisations à la une viennent de
 * `content/realisations/` (champ `aLaUne`).
 */

/**
 * ACCROCHE DU HÉROS : trois propositions, une seule active.
 * Pour changer : commenter celle-ci, décommenter une autre.
 */
export const heroTagline: LocalizedText = {
  fr: "Les outils qui font tourner votre business.",
  en: "The tools that run your business.",
};

// export const heroTagline: LocalizedText = {
//   fr: "Arrêtez de bricoler. On construit.",
//   en: "Stop patching things together. We build.",
// };

// export const heroTagline: LocalizedText = {
//   fr: "Votre business, sans les tâches qui le ralentissent.",
//   en: "Your business, without the chores that slow it down.",
// };

export const heroText: LocalizedText = {
  fr: "On construit des CRM, on intègre l'IA, on pilote vos pubs, on livre vos sites et vos applications. Sur mesure, pour les entreprises qui ont mieux à faire que de recopier des tableurs.",
  en: "We build CRMs, integrate AI, run your ads and deliver your websites and apps. Custom-made, for companies with better things to do than copy spreadsheets.",
};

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
        fr: "Demandes, devis, calendrier, messages : tout au même endroit, dans un outil construit autour de votre façon de travailler.",
        en: "Requests, quotes, calendar, messages: everything in one place, in a tool built around the way you work.",
      },
      link: {
        href: "/realisations/45beach-or-hakerem",
        label: {
          fr: "Voir le CRM de 45Beach et Or HaKerem",
          en: "See the 45Beach and Or HaKerem CRM",
        },
      },
    },
    {
      id: "ia",
      title: { fr: "L'IA dans vos outils", en: "AI in your tools" },
      text: {
        fr: "On la branche là où elle fait gagner du temps : trier, résumer, préparer une réponse. Votre équipe garde la main.",
        en: "We plug it in where it saves time: sorting, summarizing, drafting a reply. Your team stays in charge.",
      },
      link: {
        href: "/realisations/les-assureurs-experts",
        label: {
          fr: "Voir le projet Les Assureurs Experts",
          en: "See the Les Assureurs Experts project",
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
        href: "/reserver-un-appel",
        label: { fr: "Parler de vos pubs", en: "Talk about your ads" },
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
        href: "/offres",
        label: { fr: "Voir les offres", en: "See the offers" },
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
