import type { SiteLocale } from "@/i18n/locale";
import { absoluteUrl } from "@/lib/localized-routes";
import { SITE_URL } from "@/lib/site-url";

interface ArticleJsonLdProps {
  /** Chemin de l'article dans la langue de la page. */
  path: string;
  headline: string;
  description: string;
  publishedAt: string;
  updatedAt: string;
  author: string;
  locale: SiteLocale;
  /** Catégorie de l'article : le libellé de son service. */
  section: string;
  /** Sources externes citées dans l'article (propriété `citation`). */
  citations?: { label: string; url: string }[];
  /** Image de l'article, sous `public/`. */
  image?: string;
}

/**
 * `BlogPosting` d'un article du blog, avec `articleSection` (le service de
 * l'article). `datePublished` et `author` sont requis par Google pour les
 * résultats enrichis d'article. `<` échappé : un texte ne peut pas fermer la
 * balise `<script>`.
 */
export function ArticleJsonLd({
  path,
  headline,
  description,
  publishedAt,
  updatedAt,
  author,
  locale,
  section,
  citations,
  image,
}: ArticleJsonLdProps) {
  const url = absoluteUrl(path);

  const data = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    url,
    headline,
    description,
    datePublished: publishedAt,
    dateModified: updatedAt,
    inLanguage: locale === "fr" ? "fr-FR" : "en-US",
    articleSection: section,
    author: { "@type": "Organization", name: author, url: SITE_URL },
    publisher: { "@id": `${SITE_URL}/#organization` },
    image: `${SITE_URL}${image ?? "/opengraph-image"}`,
    ...(citations?.length
      ? {
          citation: citations.map((source) => ({
            "@type": "CreativeWork",
            name: source.label,
            url: source.url,
          })),
        }
      : {}),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
