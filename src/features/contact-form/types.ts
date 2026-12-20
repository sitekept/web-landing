import type { SiteLocale } from "@/i18n/locale";

/** Champs que le visiteur peut avoir à corriger. */
export type FieldName =
  | "firstName"
  | "lastName"
  | "phone"
  | "email"
  | "message"
  | "startsAt";

/** `digits` : des lettres tapées dans le téléphone, que le champ a effacées. */
export type FieldErrorCode = "required" | "invalid" | "tooLong" | "chars" | "digits";

export type FieldErrors = Partial<Record<FieldName, FieldErrorCode>>;

export interface ContactValues {
  firstName: string;
  lastName: string;
  /** Numéro au format E.164, ou chaîne vide. */
  phone: string;
  /** Pays choisi dans le sélecteur d'indicatif, ISO-2. */
  phoneCountry: string;
  email: string;
  message: string;
  /** Identifiant d'offre de `src/content/pricing.ts`, ou chaîne vide. */
  offer: string;
}

/** Textes des champs, communs à la demande de rappel et au rendez-vous. */
export interface FormCopy {
  locale: SiteLocale;
  labels: {
    firstName: string;
    lastName: string;
    phone: string;
    phoneCountry: string;
    phoneHint: string;
    email: string;
    message: string;
    messagePlaceholder: string;
    /** Annonce de la limite du texte libre ; `{max}` est remplacé par la limite. */
    messageLimit: string;
    offer: string;
    offerNone: string;
    optional: string;
    honeypot: string;
  };
  errors: {
    firstNameRequired: string;
    lastNameRequired: string;
    phoneRequired: string;
    phoneInvalid: string;
    phoneDigits: string;
    emailRequired: string;
    emailInvalid: string;
    startsAtRequired: string;
    tooLong: string;
    chars: string;
    summary: string;
    rate: string;
    generic: string;
  };
  lead: {
    submit: string;
    submitting: string;
    successTitle: string;
    successText: string;
  };
  privacy: { text: string; link: string; href: string };
  /** Coordonnées directes, proposées quand l'envoi échoue. */
  direct: { email: string; phoneDisplay: string; phoneHref: string };
  offers: { id: string; label: string }[];
}
