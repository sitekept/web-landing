import type { SiteLocale } from "@/i18n/locale";
import { getArticleByKey, getArticles } from "@/lib/content/blog";
import { getOffre, getOffres } from "@/lib/content/offres";
import { SITE_URL } from "@/lib/site-url";
import { STATIC_PATH_MAP, localizeHref, type PathMap } from "@/lib/i18n-paths";

/**
 * Pages reliées entre elles, français → anglais : pages fixes et articles.
 * Construite depuis `content/` : un fichier ajouté y entre tout seul. C'est la
 * table transmise au sélecteur de langue, donc écrite dans le HTML de chaque
 * page : les offres par métier, sans lien depuis le site, n'y sont pas.
 */
export const LINKED_PATH_MAP: PathMap = {
  ...STATIC_PATH_MAP,
  ...Object.fromEntries(
    getArticles("fr").map(({ key }) => [
      `/blog/${key}`,
      `/en/blog/${getArticleByKey(key, "en")!.slug}`,
    ])
  ),
};

/** La seule offre demandée, pour le sélecteur de langue de sa propre page. */
export function offerPathMap(slug: string, locale: SiteLocale): PathMap {
  const offre = getOffre(slug, locale);
  return offre
    ? { [`/offres/${offre.slug.fr}`]: `/en/offers/${offre.slug.en}` }
    : {};
}

/** Table complète des chemins français → anglais, côté serveur. */
export const PATH_MAP: PathMap = {
  ...LINKED_PATH_MAP,
  ...Object.fromEntries(
    getOffres().map(({ slug }) => [
      `/offres/${slug.fr}`,
      `/en/offers/${slug.en}`,
    ])
  ),
};

/** Chemin de la page dans la langue demandée, à partir du chemin français. */
export function localizePath(frenchPath: string, locale: SiteLocale): string {
  return localizeHref(frenchPath, locale, PATH_MAP);
}

/** Fabrique un traducteur de liens pour une langue donnée. */
export function linkLocalizer(locale: SiteLocale) {
  return (frenchPath: string) => localizePath(frenchPath, locale);
}

export function absoluteUrl(path: string): string {
  return path === "/" ? SITE_URL : `${SITE_URL}${path}`;
}

/** Alternatives hreflang d'une page, à partir de son chemin français. */
export function getLanguageAlternates(frenchPath: string) {
  const fr = absoluteUrl(frenchPath);
  const en = absoluteUrl(localizePath(frenchPath, "en"));

  return {
    fr,
    en,
    "x-default": fr,
  };
}
