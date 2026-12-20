/**
 * Textes français de la page Tarifs. Aucun montant ici : les prix, les taux et
 * les délais arrivent en paramètre, depuis `src/content/pricing.ts`.
 *
 * Les espaces avant « : », « ; » et « ? » sont rendues insécables par
 * `getPricingCopy` (`copy.ts`).
 */
export const PRICING_COPY_FR = {
  metaTitle: "Tarifs : site, CRM, maintenance, SEO, réseaux | Sitekept",
  metaDescription: (site: string, siteCrm: string) =>
    `Les prix de Sitekept : site internet ${site}, site + CRM ${siteCrm}, maintenance, SEO / GEO, réseaux sociaux et pubs. Au mois ou à l'année.`,
  h1: "Tarifs",
  lead: (annualDiscount: string) =>
    `Tous les prix, au même endroit. Un site se paie une fois. La maintenance, le SEO et les publications sur les réseaux sont des abonnements : au mois, sans engagement, ou à l'année, payée en une fois avec ${annualDiscount} de remise. L'automatisation des réseaux se paie une seule fois.`,

  indexLabel: "Sommaire des tarifs",
  indexItems: {
    sites: "Sites internet",
    maintenance: "Maintenance",
    seo: "SEO / GEO / AEO",
    reseaux: "Réseaux sociaux",
    pubs: "Pubs payantes",
  },
  conditionsLine: {
    before: "Les délais, le paiement et le détail de chaque offre :",
    link: "lire les Conditions de vente",
  },

  choose: "Choisir cette offre",
  learnMore: "En savoir plus",
  learnMoreAbout: (offer: string) => ` sur l'offre ${offer}`,
  actionFor: (action: string, offer: string) => `${action} : ${offer}`,
  included: "inclus",
  notIncluded: "non inclus",
  featureColumn: "Ce qui est compris",
  priceRow: "Prix",
  conditionsLinkLabel: (section: string) =>
    `${section} dans les Conditions de vente`,

  sites: {
    title: "Sites internet",
    caption:
      "Les trois offres de site, ligne par ligne. Chaque offre reprend tout ce que contient la précédente.",
    deliveryLabel: "Livraison",
    delivery: (days: string) => `Livré en ${days}`,
    quoteNote: "Délai et périmètre fixés par le devis",
    payment: (deposit: string) =>
      `Paiement des sites et du CRM : ${deposit} à la commande, le solde à la livraison.`,
    paymentLink: "Le paiement",
    examplesSummary: "IA et sur-mesure : des exemples de ce qu'on met en place",
    examples: [
      "des agents WhatsApp",
      "des agents d'appel configurables",
      "une IA reliée au CRM",
      "des workflows pour les devis, les relances et les factures",
      "le tri des mails",
      "un assistant sur le site",
      "l'analyse des pubs",
    ],
    examplesNote:
      "Chaque projet fait l'objet d'un devis, établi après un appel. Les frais d'usage (IA, WhatsApp, minutes d'appel, etc.) sont payés à part, par vous.",
    optionKicker: "Option",
    optionTitle: "Ajouter une 3D immersive",
    optionPrice: (price: string) => `${price} en 3D`,
  },

  billing: {
    title: "Abonnements : au mois ou à l'année",
    legend: "Paiement des abonnements",
    monthly: "Mensuel",
    annual: (discount: string) => `Annuel −${discount}`,
    help: (discount: string) =>
      `En annuel, vous payez l'année en une fois, avec ${discount} de remise. Cela vaut pour la maintenance, le SEO / GEO / AEO et les packs de contenus ; pas pour les pubs, l'automatisation des réseaux ni les sites.`,
    link: "Le paiement annuel",
    equivalent: (perMonth: string) => `soit ${perMonth}, payé en une fois`,
  },

  maintenance: {
    title: "Maintenance (optionnelle)",
    lead: "Sans engagement et résiliable chaque mois, sauf si vous choisissez le paiement annuel.",
    caption:
      "Les trois formules de maintenance, ligne par ligne. Chaque formule reprend tout ce que contient la précédente.",
    notes: [
      "Une modification, c'est un changement sur une page existante : un texte, une image, un prix, un horaire. Une nouvelle page ou une nouvelle fonctionnalité est sur devis.",
      "Les modifications non utilisées dans le mois sont perdues. La formule Essentiel ne couvre pas la maintenance du CRM.",
    ],
    link: "La maintenance",
  },

  seo: {
    title: "SEO / GEO / AEO",
    lead: "Le travail de fond pour votre visibilité sur Google et dans les réponses des IA.",
    includes: [
      "Suivi technique du site",
      "Une page ou un article optimisé par mois",
      "Rapport mensuel",
    ],
    note: "Aucune position n'est garantie, ni sur Google ni dans les réponses des IA : on s'engage sur le travail fourni. Il n'y a pas de durée minimum.",
    link: "Le SEO / GEO / AEO",
  },

  reseaux: {
    title: "Réseaux sociaux",
    automation: {
      title: "Automatisation : vous créez vos contenus",
      setup: (days: string) => `Mise en place en ${days}`,
      includes: (months: number) => [
        "Vos pages Facebook, Instagram et TikTok créées",
        "Une interface de publication, avec l'IA",
        "IA avec validation humaine : vous validez chaque contenu et chaque publication",
        `${months} mois de maintenance de l'outil offerts`,
      ],
    },
    packs: {
      title: "Contenus créés par l'agence",
      lead: "Sur tous vos réseaux, avec la création de vos pages offerte.",
      caption:
        "Les trois packs de contenus, ligne par ligne. Chaque pack reprend tout ce que contient le précédent.",
      notes: [
        "Un post, c'est un visuel et son texte, que vous validez avant publication. Les posts non utilisés dans le mois sont perdus.",
        "Les packs sont sans engagement, et le budget pub n'est jamais compris.",
      ],
    },
    link: "Les réseaux sociaux",
  },

  pubs: {
    title: "Gestion des pubs payantes",
    or: (rate: string) => `ou ${rate} du budget pub, si ce montant est plus élevé.`,
    exampleTitle: "Exemple",
    exampleBudget: "de budget pub sur le mois",
    exampleRate: "du budget",
    exampleFee: "de gestion pour ce mois",
    points: [
      "Vous payez le budget pub directement aux plateformes.",
      "Les comptes pub restent à votre nom.",
      "Les visuels des pubs sont compris.",
      "Facturée au mois, en début de mois, sans engagement. Le paiement annuel ne s'applique pas.",
    ],
    note: "Aucun résultat n'est garanti : on s'engage sur la gestion.",
    link: "Les publicités payantes",
  },

  conditions: {
    title: "Tout est écrit dans les Conditions de vente",
    text: "Les délais, le paiement et le contenu exact de chaque offre y sont détaillés.",
    button: "Lire les Conditions de vente",
    anchorsLabel: "Aller directement à",
    anchors: {
      delais: "Délais",
      paiement: "Paiement des sites et des CRM",
      "paiement-annuel": "Paiement annuel",
      maintenance: "Maintenance",
      "seo-geo": "SEO / GEO / AEO",
      reseaux: "Réseaux sociaux",
      pubs: "Publicités payantes",
    },
  },
};

export type PricingCopy = typeof PRICING_COPY_FR;
