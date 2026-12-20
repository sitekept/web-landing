import type { ReactNode } from "react";
import type { SiteLocale } from "@/i18n/locale";

/**
 * Forme du contenu d'une page service (`src/content/services/<id>.tsx`).
 *
 * Chaque fichier exporte `getContent(locale): ServiceContent`. La mise en page
 * vient de la vue (`src/views/service.tsx`) : un `body` ne contient que du HTML
 * de texte (`<p>`, `<ul>`, `<li>`, `<strong>`, liens `next/link`), jamais de
 * titre, de classe de mise en page ni d'image.
 *
 * Règles : aucun prix ni délai écrit à la main (tout vient de
 * `src/content/pricing.ts`), aucun nom de client ni de ville, les liens
 * internes passent par `linkLocalizer(locale)`.
 */
export interface ServiceSection {
  /** Ancre HTML, identique en FR et en EN, unique dans la page. */
  id: string;
  /** Rendu en `<h2>`. */
  title: string;
  body: ReactNode;
}

export interface ServiceFaqItem {
  question: string;
  /** Texte brut : il sert aussi au JSON-LD `FAQPage`. */
  answer: string;
}

export interface ServiceContent {
  /** Balise `<title>`, unique sur le site. */
  metaTitle: string;
  /** Meta description, unique sur le site. */
  metaDescription: string;
  /** Unique `<h1>` de la page. */
  h1: string;
  /** Introduction, à côté de la bannière sur ordinateur, dessous sur mobile. */
  lead: ReactNode;
  sections: ServiceSection[];
  /** Preuve ou exemple propre au service. */
  proof?: { title: string; body: ReactNode };
  faq: ServiceFaqItem[];
  /** Bloc final : prix et liens de fin, au-dessus des boutons d'appel. */
  closing: { title: string; body: ReactNode };
}

export type GetServiceContent = (locale: SiteLocale) => ServiceContent;
