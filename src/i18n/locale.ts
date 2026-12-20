/**
 * Langues du site et petits outils de texte bilingue.
 *
 * Fichier sans dépendance : il peut être importé aussi bien par un composant
 * client que par le code serveur, sans embarquer de contenu dans le bundle.
 */
export type SiteLocale = "fr" | "en";

export type LocalizedText = Record<SiteLocale, string>;

export function getLocalizedText(
  value: LocalizedText,
  locale: SiteLocale
): string {
  return value[locale];
}

export function getLocalizedValue<T>(
  value: Record<SiteLocale, T>,
  locale: SiteLocale
): T {
  return value[locale];
}
