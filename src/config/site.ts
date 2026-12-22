import { CONDITIONS_PATH, PRICING_PATH, SERVICE_PATHS } from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";

/**
 * Coordonnées et réglages du site, au même endroit.
 * Sans dépendance de contenu : importable côté client (`pricing.ts` est fait de
 * données pures).
 */
export const SITE = {
  name: "Sitekept",
  email: "sitekept@gmail.com",
  phone: { display: "+33 6 51 17 99 25", e164: "+33651179925" },
} as const;

/**
 * Les repères « À COMPLÉTER » s'affichent en local et sur les previews, jamais
 * sur le site en production.
 */
export const SHOW_TODO_MARKERS = process.env.VERCEL_ENV !== "production";

/** Chemins français : `linkLocalizer` les traduit. */
export const ROUTES = {
  home: "/",
  work: "/realisations",
  /** Seul projet à avoir sa propre page. */
  mila: "/realisations/mila",
  offers: "/offres",
  blog: "/blog",
  book: "/reserver-un-appel",
  pricing: PRICING_PATH,
  visibility: "/seo-geo",
  faq: "/faq",
  conditions: CONDITIONS_PATH,
  legal: "/mentions-legales",
  privacy: "/privacy",
  terms: "/terms",
  /** Pages service, par identifiant (`ServiceId` de `src/content/pricing.ts`). */
  services: SERVICE_PATHS,
} as const;

/**
 * WhatsApp. Le numéro vient de `NEXT_PUBLIC_WHATSAPP_NUMBER` (format
 * international, avec ou sans `+`) et, à défaut, du téléphone du site.
 */
const WHATSAPP_NUMBER = (
  process.env.NEXT_PUBLIC_WHATSAPP_NUMBER?.trim() || SITE.phone.e164
).replace(/\D/g, "");

export const WHATSAPP = {
  /** Chiffres seuls, sans `+` : le format attendu par `wa.me`. */
  number: WHATSAPP_NUMBER,
  /** Message d'ouverture, prérempli dans la conversation. */
  message: {
    fr: "Bonjour Sitekept, j'ai un projet et j'aimerais en parler.",
    en: "Hello Sitekept, I have a project and would like to talk about it.",
  },
} as const;

/**
 * Lien direct vers la conversation avec le numéro du site, sans message
 * prérempli : bouton rond et écran final de l'accueil.
 */
export const WHATSAPP_CHAT_HREF = `https://wa.me/${SITE.phone.e164.replace("+", "")}`;

/** Lien `https://wa.me/<numéro>` avec le message d'ouverture dans la langue. */
export function whatsappHref(locale: SiteLocale): string {
  return `https://wa.me/${WHATSAPP.number}?text=${encodeURIComponent(
    WHATSAPP.message[locale]
  )}`;
}
