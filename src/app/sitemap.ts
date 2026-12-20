import { MetadataRoute } from "next";
import { metierPages } from "@/content/metier-pages";
import { ROUTES } from "@/config/site";
import { SERVICE_LIST } from "@/content/services";
import { getArticles } from "@/lib/content/blog";
import { getOffres } from "@/lib/content/offres";
import { getRealisations } from "@/lib/content/realisations";
import {
  absoluteUrl,
  getLanguageAlternates,
  localizePath,
} from "@/lib/localized-routes";

/**
 * Sitemap des pages commerciales uniquement.
 *
 * Les anciennes adresses des démos de templates (/boulangerie, /dentiste, ...)
 * n'y figurent pas : elles redirigent en 301 (`src/lib/redirects.ts`).
 *
 * `lastModified` n'est renseigné que là où une date réelle existe : les
 * articles portent désormais `updatedAt`. Il reste omis sur les pages
 * statiques, faute de date de modification fiable — un `lastmod` égal à la
 * date de build est un signal de fraîcheur faux, que Google apprend à ignorer.
 *
 * Chaque page est déclarée dans ses deux langues, chacune portant ses
 * alternatives hreflang : l'anglais est servi sous /en avec des slugs propres.
 */
type SitemapEntry = MetadataRoute.Sitemap[number];

interface PageEntry {
  /** Chemin français de la page. */
  path: string;
  changeFrequency: NonNullable<SitemapEntry["changeFrequency"]>;
  priority: number;
  lastModified?: Date;
}

const pages: PageEntry[] = [
  { path: ROUTES.home, changeFrequency: "weekly", priority: 1 },
  ...SERVICE_LIST.map((service) => ({
    path: service.path,
    changeFrequency: "monthly" as const,
    priority: 0.9,
  })),
  { path: ROUTES.offers, changeFrequency: "monthly", priority: 0.9 },
  ...getOffres().map((offre) => ({
    path: `${ROUTES.offers}/${offre.slug.fr}`,
    changeFrequency: "monthly" as const,
    priority: 0.9,
  })),
  { path: ROUTES.work, changeFrequency: "monthly", priority: 0.9 },
  ...getRealisations().map((realisation) => ({
    path: `${ROUTES.work}/${realisation.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.8,
  })),
  { path: ROUTES.book, changeFrequency: "yearly", priority: 0.8 },
  { path: ROUTES.blog, changeFrequency: "weekly", priority: 0.8 },
  ...getArticles("fr").map((article) => ({
    path: `${ROUTES.blog}/${article.key}`,
    lastModified: new Date(article.dateMiseAJour),
    changeFrequency: "monthly" as const,
    priority: 0.7,
  })),
  // Pages métier : cible « site internet {métier} », longue traîne à forte
  // intention commerciale.
  ...metierPages.map((page) => ({
    path: `/${page.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  })),
  { path: ROUTES.pricing, changeFrequency: "monthly", priority: 0.7 },
  { path: ROUTES.faq, changeFrequency: "monthly", priority: 0.6 },
  { path: ROUTES.conditions, changeFrequency: "yearly", priority: 0.4 },
  { path: ROUTES.visibility, changeFrequency: "monthly", priority: 0.6 },
  { path: ROUTES.privacy, changeFrequency: "yearly", priority: 0.2 },
  { path: ROUTES.terms, changeFrequency: "yearly", priority: 0.2 },
  { path: ROUTES.legal, changeFrequency: "yearly", priority: 0.2 },
];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.flatMap(({ path, ...entry }) => {
    const alternates = { languages: getLanguageAlternates(path) };

    return (["fr", "en"] as const).map((locale) => ({
      url: absoluteUrl(localizePath(path, locale)),
      ...entry,
      alternates,
    }));
  });
}
