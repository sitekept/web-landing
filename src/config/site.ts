/**
 * Coordonnées et réglages du site, au même endroit.
 * Sans dépendance de contenu : importable côté client.
 */
export const SITE = {
  name: "Sitekept",
  email: "sitekept@gmail.com",
  phone: { display: "+33 6 51 17 99 25", e164: "+33651179925" },
} as const;

/**
 * Lien vers un agenda en ligne (Cal.com, Calendly…). Facultatif : sans lui, la
 * page « Réserver un appel » affiche le formulaire seul.
 */
export const BOOKING_URL = process.env.NEXT_PUBLIC_BOOKING_URL?.trim() || null;

/**
 * Les repères « À COMPLÉTER » s'affichent en local et sur les previews, jamais
 * sur le site en production.
 */
export const SHOW_TODO_MARKERS = process.env.VERCEL_ENV !== "production";

/** Chemins français : `linkLocalizer` les traduit. */
export const ROUTES = {
  home: "/",
  work: "/realisations",
  offers: "/offres",
  blog: "/blog",
  book: "/reserver-un-appel",
  pricing: "/tarifs",
  templates: "/templates",
  visibility: "/seo-geo",
  legal: "/mentions-legales",
  privacy: "/privacy",
  terms: "/terms",
} as const;
