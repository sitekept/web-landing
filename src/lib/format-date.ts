import type { SiteLocale } from "@/i18n/locale";

/** Date lisible à partir d'un `AAAA-MM-JJ`. En UTC : le jour ne glisse jamais. */
export function formatDate(isoDate: string, locale: SiteLocale): string {
  return new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(isoDate));
}
