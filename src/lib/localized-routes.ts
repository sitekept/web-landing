import type { SiteLocale } from "@/i18n/locale";
import { metierPages } from "@/content/metier-pages";
import { metierPagesEn } from "@/content/metier-pages-en";
import { publicTemplates } from "@/content/templates/registry";
import { getArticleByKey, getArticles } from "@/lib/content/blog";
import { getOffres } from "@/lib/content/offres";
import { getRealisations } from "@/lib/content/realisations";
import { SITE_URL } from "@/lib/site-url";
import { STATIC_PATH_MAP, localizeHref, type PathMap } from "@/lib/i18n-paths";

/**
 * Pages du site, français → anglais : pages fixes, réalisations, offres,
 * articles et pages métier. Construite depuis `content/` : un fichier ajouté y
 * entre tout seul. C'est la table transmise au sélecteur de langue.
 */
export const SITE_PATH_MAP: PathMap = {
  ...STATIC_PATH_MAP,
  ...Object.fromEntries(
    getRealisations().map(({ slug }) => [
      `/realisations/${slug}`,
      `/en/our-work/${slug}`,
    ])
  ),
  ...Object.fromEntries(
    getOffres().map(({ slug }) => [
      `/offres/${slug.fr}`,
      `/en/offers/${slug.en}`,
    ])
  ),
  ...Object.fromEntries(
    getArticles("fr").map(({ key }) => [
      `/blog/${key}`,
      `/en/blog/${getArticleByKey(key, "en")!.slug}`,
    ])
  ),
  ...Object.fromEntries(
    metierPages.map((page) => [
      `/${page.slug}`,
      `/en/${metierPagesEn[page.slug].slug}`,
    ])
  ),
};

/**
 * Table complète : les pages du site, plus les démos de templates (toutes
 * bilingues). Elle sert aux liens, jamais au sitemap ni aux hreflang, qui ne
 * parcourent que leurs propres listes de pages (les démos sont `noindex`, voir
 * `src/app/sitemap.ts`).
 */
export const PATH_MAP: PathMap = {
  ...SITE_PATH_MAP,
  ...Object.fromEntries(
    publicTemplates.map((template) => [
      `/${template.slug}`,
      `/en/${template.slug}`,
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
