import type { ReactNode } from "react";
import type { LocalizedText } from "@/i18n/locale";
import type { FaqFigures } from "./figures";

/** Une question, telle que la page et le JSON-LD la reçoivent. */
export interface FaqItem {
  /** Ancre HTML : `<thème>-<question>`, identique en FR et en EN. */
  id: string;
  question: string;
  /** Réponse affichée : paragraphes et liens internes. */
  answer: ReactNode;
  /** La même réponse en texte brut, pour le bloc `FAQPage`. */
  answerText: string;
}

export interface FaqTheme {
  id: string;
  title: string;
  items: FaqItem[];
}

export interface FaqPageContent {
  metaTitle: string;
  metaDescription: string;
  h1: string;
  lead: string;
  themes: FaqTheme[];
}

/** Lien interne dans une réponse. `to` est un chemin français, ancre comprise. */
export interface FaqLink {
  text: string;
  to: string;
}

/** Un morceau de paragraphe : du texte, ou un lien posé sur des mots du texte. */
export type FaqInline = string | FaqLink;

/** Un paragraphe : une chaîne seule, ou du texte et des liens à la suite. */
export type FaqParagraph = string | FaqInline[];

/** Question et réponse dans une langue. */
export interface FaqCopy {
  q: string;
  a: FaqParagraph[];
}

/**
 * Définition d'une question : un seul identifiant pour les deux langues, et une
 * fonction par langue qui reçoit les prix et délais déjà mis en forme.
 */
export interface FaqEntry {
  id: string;
  fr: (f: FaqFigures) => FaqCopy;
  en: (f: FaqFigures) => FaqCopy;
}

export interface FaqThemeDefinition {
  id: string;
  title: LocalizedText;
  items: FaqEntry[];
}
