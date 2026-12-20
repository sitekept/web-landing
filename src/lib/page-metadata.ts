import type { Metadata } from "next";
import type { SiteLocale } from "@/i18n/locale";
import {
  absoluteUrl,
  getLanguageAlternates,
  localizePath,
} from "@/lib/localized-routes";

/**
 * Chemin de l'image de partage (Open Graph et Twitter) selon la langue : le
 * dessin est le même, le texte suit la langue de la page. `metadataBase`
 * (`root-document.tsx`) la rend absolue dans le HTML servi.
 */
export function openGraphImagePath(locale: SiteLocale): string {
  return locale === "en" ? "/en/opengraph-image" : "/opengraph-image";
}

interface PageMetadataInput {
  title: string;
  description: string;
  /** Chemin français de la page : l'équivalent anglais en est déduit. */
  path: string;
  locale: SiteLocale;
  /** Dates d'un article : la carte de partage devient de type `article`. */
  article?: { publishedTime: string; modifiedTime: string };
  /** Image propre à la page, sous `public/`. Sinon, l'image du site. */
  image?: string;
}

export function buildPageMetadata({
  title,
  description,
  path,
  locale,
  article,
  image,
}: PageMetadataInput): Metadata {
  const url = absoluteUrl(localizePath(path, locale));
  const shareImage = image ?? openGraphImagePath(locale);

  return {
    title,
    description,
    alternates: {
      canonical: url,
      // hreflang : chaque version déclare l'autre, et le français sert de
      // version par défaut.
      languages: getLanguageAlternates(path),
    },
    openGraph: {
      title,
      description,
      url,
      siteName: "Sitekept",
      locale: locale === "fr" ? "fr_FR" : "en_US",
      ...(article ? { type: "article", ...article } : { type: "website" }),
      // Déclarée explicitement : une page qui définit `openGraph` remplace
      // celui du layout, et l'image de la route src/app/opengraph-image/route.tsx
      // n'est alors plus rattachée. Sans elle, `summary_large_image` ci-dessous
      // produit une carte de partage vide.
      images: [image ?? { url: shareImage, width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      creator: "@sitekept",
      images: [shareImage],
    },
  };
}
