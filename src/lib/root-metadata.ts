import type { Metadata, Viewport } from "next";
import type { SiteLocale } from "@/i18n/locale";
import { absoluteUrl, localizePath } from "@/lib/localized-routes";
import { openGraphImagePath } from "@/lib/page-metadata";
import { getMessage } from "@/lib/site-messages";
import { SITE_URL } from "@/lib/site-url";

/**
 * Métadonnées communes aux layouts racines (site FR, site EN, projets).
 * Séparées du document HTML (`root-document.tsx`) pour qu'un layout puisse les
 * utiliser sans importer le document et ses polices.
 */
export const rootViewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export function buildRootMetadata(locale: SiteLocale): Metadata {
  return {
    metadataBase: new URL(SITE_URL),
    title: getMessage(locale, "metadata.title"),
    description: getMessage(locale, "metadata.description"),
    authors: [{ name: getMessage(locale, "metadata.authors") }],
    creator: getMessage(locale, "metadata.creator"),
    publisher: getMessage(locale, "metadata.publisher"),
    icons: {
      icon: [
        {
          url: "/favicon.ico",
          sizes: "any",
        },
      ],
      apple: [
        {
          url: "/apple-icon.png",
          type: "image/png",
          sizes: "180x180",
        },
      ],
    },
    manifest: "/my-favicon/site.webmanifest",
    appleWebApp: {
      title: getMessage(locale, "metadata.appleMobileWebAppTitle"),
    },
    openGraph: {
      title: getMessage(locale, "metadata.openGraph.title"),
      description: getMessage(locale, "metadata.openGraph.description"),
      url: absoluteUrl(localizePath("/", locale)),
      siteName: getMessage(locale, "metadata.openGraph.siteName"),
      locale: locale === "fr" ? "fr_FR" : "en_US",
      type: "website",
      images: [
        { url: openGraphImagePath(locale), width: 1200, height: 630 },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: getMessage(locale, "metadata.twitter.title"),
      description: getMessage(locale, "metadata.twitter.description"),
      creator: getMessage(locale, "metadata.twitter.creator"),
      images: [openGraphImagePath(locale)],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
  };
}
