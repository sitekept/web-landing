import type { SiteLocale } from "@/i18n/locale";

/**
 * Typographie française : espace insécable devant « : ; ? ! ».
 * Sert aux textes repris d'un article (sommaire, bloc d'appel) sans toucher
 * au fichier de l'article.
 */
export function typo(text: string, locale: SiteLocale): string {
  if (locale !== "fr") return text;
  return text.replace(/ ([:;?!])(?=\s|$)/g, "\u00a0$1");
}
