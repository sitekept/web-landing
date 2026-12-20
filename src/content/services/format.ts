import type { SiteLocale } from "@/i18n/locale";

const NBSP = "\u00a0";

/** « 7 jours ouvrés » / « 7 business days », à partir d'un délai de `pricing.ts`. */
export function businessDays(count: number, locale: SiteLocale): string {
  return locale === "fr" ? `${count}${NBSP}jours ouvrés` : `${count} business days`;
}
