/**
 * Textes de la démo. Cabinet, équipe, adresse, horaires et tarifs inventés ;
 * le numéro vient de la plage réservée aux œuvres de fiction : affiché, jamais
 * cliquable.
 */
export const DEMO_PATH = "/demo/cabinet-dentaire";
export const OFFER_PATH = "/offres/site-cabinet-dentaire";

export const CABINET = {
  name: "Cabinet Valombrine",
  phone: "01\u00a099\u00a000\u00a012\u00a034",
  street: "14, allée du Vieux-Cadran",
  city: "Clairombre",
} as const;

export const BOOKING_LABEL = "Prendre rendez-vous";

export const DEMO_LINE = {
  text: "Démo Sitekept, cabinet fictif",
  link: "Voir l’offre",
} as const;

export const HERO = {
  /** Coupe choisie : une ligne du titre par entrée. */
  titleLines: ["Prenez soin", "de votre sourire,", "en toute sérénité."],
  lead: "Un cabinet à taille humaine, où l’on prend le temps de tout vous expliquer.",
  discover: "Découvrir le cabinet",
} as const;

export const VISIT = {
  title: "Votre première visite",
  steps: [
    {
      title: "On vous accueille.",
      text: "Un café, un fauteuil, pas de précipitation.",
    },
    {
      title: "On vous écoute.",
      text: "Vos questions, vos craintes, vos habitudes.",
    },
    {
      title: "On vous explique.",
      text: "Chaque étape, avant de commencer.",
    },
    {
      title: "Vous décidez.",
      text: "Un plan de soins et un devis clairs, sans pression.",
    },
  ],
} as const;

export const CARE = {
  title: "Nos soins",
  cards: [
    {
      title: "Contrôle et détartrage",
      text: "Un examen complet et un nettoyage, une à deux fois par an.",
    },
    {
      title: "Soins et caries",
      text: "Soigner la dent, et la garder chaque fois que c’est possible.",
    },
    {
      title: "Orthodontie",
      text: "Aligner les dents, chez l’enfant comme chez l’adulte.",
    },
    {
      title: "Implants et prothèses",
      text: "Remplacer une dent absente, ou recouvrir une dent abîmée.",
    },
  ],
} as const;

export const TEAM = {
  title: "L’équipe et le lieu",
  members: [
    { name: "Hélène", role: "Assistante dentaire" },
    { name: "Mathieu", role: "Chirurgien-dentiste" },
    { name: "Sophie", role: "Chirurgienne-dentiste" },
  ],
} as const;

export const INFO = {
  title: "Infos pratiques",
  hours: {
    title: "Horaires",
    rows: [
      { days: "Du lundi au jeudi", time: "8\u00a0h\u00a030 à 19\u00a0h" },
      { days: "Vendredi", time: "8\u00a0h\u00a030 à 17\u00a0h" },
      { days: "Samedi", time: "9\u00a0h à 12\u00a0h\u00a030" },
      { days: "Dimanche", time: "Fermé" },
    ],
  },
  access: {
    title: "Accès",
    lines: [
      "Rez-de-chaussée, entrée de plain-pied.",
      "Bus\u00a04, arrêt Vieux-Cadran.",
      "Parking de la Halle, à deux minutes à pied.",
    ],
    phoneLabel: "Téléphone",
  },
  payment: {
    title: "Moyens de paiement",
    lines: [
      "Carte bancaire, chèque, espèces, virement.",
      "Pensez à votre carte Vitale et à votre carte de mutuelle.",
    ],
  },
  prices: {
    title: "Tarifs",
    tag: "exemple",
    rows: [
      { name: "Consultation", price: "23\u00a0€" },
      { name: "Détartrage", price: "29\u00a0€" },
      { name: "Soin d’une carie", price: "45\u00a0€" },
      { name: "Couronne en céramique", price: "550\u00a0€" },
      { name: "Pose d’un implant", price: "950\u00a0€" },
    ],
  },
} as const;

export const FINAL = { title: "On vous attend." } as const;
