import type { SiteLocale } from "@/i18n/locale";
import { PRICING_COPY_EN } from "./copy-en";
import { PRICING_COPY_FR, type PricingCopy } from "./copy-fr";

export type { PricingCopy };

/**
 * Typographie française : l'espace avant « : », « ; », « ? » et « ! » devient
 * insécable, pour que le signe ne passe jamais seul à la ligne. S'applique aux
 * textes, aux listes et à ce que renvoient les fonctions de texte.
 */
function withFrenchSpaces<T>(value: T): T {
  if (typeof value === "string") {
    return value.replace(/ ([:;?!])/g, "\u00a0$1") as T;
  }
  if (Array.isArray(value)) {
    return value.map((item) => withFrenchSpaces(item)) as T;
  }
  if (typeof value === "function") {
    const fn = value as (...args: unknown[]) => unknown;
    return ((...args: unknown[]) => withFrenchSpaces(fn(...args))) as T;
  }
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [key, withFrenchSpaces(item)])
    ) as T;
  }
  return value;
}

const COPY: Record<SiteLocale, PricingCopy> = {
  fr: withFrenchSpaces(PRICING_COPY_FR),
  en: PRICING_COPY_EN,
};

/** Textes de la page Tarifs dans la langue demandée. */
export function getPricingCopy(locale: SiteLocale): PricingCopy {
  return COPY[locale];
}
