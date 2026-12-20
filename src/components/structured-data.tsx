import type { SiteLocale } from "@/i18n/locale";
import { ROUTES, SITE } from "@/config/site";
import type { Realisation } from "@/lib/content/realisations";
import { absoluteUrl, localizePath } from "@/lib/localized-routes";
import { getMessage } from "@/lib/site-messages";
import { SITE_URL } from "@/lib/site-url";

const ORGANIZATION_COPY = {
  fr: {
    knowsAbout: [
      "Création de sites internet",
      "CRM et back-office sur mesure",
      "Intelligence artificielle et automatisation",
      "Réseaux sociaux",
      "Publicité en ligne",
    ],
    inLanguage: "fr-FR",
  },
  en: {
    knowsAbout: [
      "Website design",
      "Custom CRM and back office",
      "Artificial intelligence and automation",
      "Social media",
      "Online advertising",
    ],
    inLanguage: "en-US",
  },
} as const;

/**
 * `<` échappé : un texte de contenu ne peut pas fermer la balise `<script>`.
 */
function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

/**
 * Données structurées de l'entité éditrice.
 *
 * Règle appliquée ici : aucune donnée non vérifiable n'est déclarée. Les
 * coordonnées proviennent du footer et des pages légales
 * (src/config/site.ts, messages/fr.json).
 *
 * Volontairement ABSENTS, faute de donnée disponible aujourd'hui :
 *  - `address` : la raison sociale, la forme juridique, le SIREN et l'adresse
 *    sont encore « À COMPLÉTER » dans messages/fr.json. Déclarer une adresse
 *    inventée serait une fausse déclaration.
 *  - `sameAs` : aucun profil social n'est lié depuis le site. À ajouter dès
 *    qu'une page LinkedIn d'entreprise est reliée depuis le footer.
 *  - `aggregateRating` : à n'ajouter QUE si des avis réels et vérifiables
 *    existent. Un rating fabriqué expose à une action manuelle Google.
 */
export function OrganizationJsonLd({ locale }: { locale: SiteLocale }) {
  const copy = ORGANIZATION_COPY[locale];
  const websiteUrl = absoluteUrl(localizePath("/", locale));

  const data = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Sitekept",
        url: SITE_URL,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/logo-sitekept-rond.webp`,
        },
        description: getMessage(locale, "metadata.description"),
        email: SITE.email,
        telephone: SITE.phone.e164,
        knowsAbout: copy.knowsAbout,
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "sales",
          email: SITE.email,
          telephone: SITE.phone.e164,
          url: absoluteUrl(localizePath(ROUTES.book, locale)),
          availableLanguage: ["fr", "en"],
        },
      },
      {
        "@type": "WebSite",
        "@id": `${websiteUrl}#website`,
        url: websiteUrl,
        name: "Sitekept",
        inLanguage: copy.inLanguage,
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
    ],
  };

  return <JsonLd data={data} />;
}

interface BlogPostingJsonLdProps {
  /** Chemin de l'article dans la langue de la page. */
  path: string;
  headline: string;
  description: string;
  publishedAt: string;
  updatedAt: string;
  author: string;
  locale: string;
  /** Sources externes citées dans l'article (propriété `citation`). */
  citations?: { label: string; url: string }[];
  /** Image de l'article, sous `public/`. */
  image?: string;
}

/**
 * Schéma d'article. `datePublished` et `author` sont obligatoires côté Google
 * pour l'éligibilité aux résultats enrichis d'article — ils n'existaient pas
 * dans le contenu avant l'ajout des champs correspondants à `BlogPost`.
 */
export function BlogPostingJsonLd({
  path,
  headline,
  description,
  publishedAt,
  updatedAt,
  author,
  locale,
  citations,
  image,
}: BlogPostingJsonLdProps) {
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

  return <JsonLd data={data} />;
}

/**
 * FAQ. À n'utiliser que si les questions/réponses sont réellement visibles
 * sur la page : Google exige que le contenu balisé soit présent à l'écran.
 */
export function FaqJsonLd({
  items,
}: {
  items: { question: string; answer: string }[];
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };

  return <JsonLd data={data} />;
}

/**
 * Fil d'Ariane. `items` est ordonné de la racine à la page courante ; le
 * dernier élément est la page elle-même.
 */
export function BreadcrumbJsonLd({
  items,
}: {
  items: { name: string; path: string }[];
}) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };

  return <JsonLd data={data} />;
}

/** Une ligne de prix d'un service, au format schema.org. */
export interface ServiceJsonLdOffer {
  name?: string;
  /** Montant en euros (pas en centimes). */
  amount: number;
  currency: string;
  /** Prix « à partir de » ou montant minimum : déclaré en `minPrice`. */
  minimum?: boolean;
  /** Prix par mois ou par page ; absent pour un paiement unique. */
  unit?: "month" | "page";
}

function offerJsonLd(offer: ServiceJsonLdOffer, url: string) {
  const amount = offer.amount.toFixed(2);
  const simple = !offer.minimum && !offer.unit;

  return {
    "@type": "Offer",
    url,
    ...(offer.name ? { name: offer.name } : {}),
    priceCurrency: offer.currency,
    ...(simple
      ? { price: amount }
      : {
          priceSpecification: {
            "@type": offer.unit ? "UnitPriceSpecification" : "PriceSpecification",
            priceCurrency: offer.currency,
            ...(offer.minimum ? { minPrice: amount } : { price: amount }),
            ...(offer.unit === "month" ? { unitCode: "MON" } : {}),
            ...(offer.unit === "page" ? { unitText: "page" } : {}),
          },
        }),
  };
}

/**
 * Service proposé, avec ses prix quand ils sont publics. `path` est le chemin
 * de la page dans sa langue. Sert aux pages service (prix de
 * `src/content/pricing.ts`) et à la page d'offre par métier.
 */
export function ServiceJsonLd({
  path,
  name,
  serviceType,
  description,
  offers = [],
}: {
  path: string;
  name: string;
  serviceType: string;
  description: string;
  offers?: ServiceJsonLdOffer[];
}) {
  const url = absoluteUrl(path);

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "Service",
        "@id": `${url}#service`,
        url,
        name,
        serviceType,
        description,
        provider: { "@id": `${SITE_URL}/#organization` },
        areaServed: { "@type": "Country", name: "France" },
        ...(offers.length > 0
          ? { offers: offers.map((offer) => offerJsonLd(offer, url)) }
          : {}),
      }}
    />
  );
}

/** Réalisation : œuvre créée par Sitekept. */
export function RealisationJsonLd({
  realisation,
  locale,
}: {
  realisation: Realisation;
  locale: SiteLocale;
}) {
  const url = absoluteUrl(
    localizePath(`${ROUTES.work}/${realisation.slug}`, locale)
  );

  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "CreativeWork",
        "@id": `${url}#projet`,
        url,
        name: realisation.titre[locale],
        description: realisation.resume[locale],
        genre: realisation.type[locale],
        creativeWorkStatus: getMessage(
          locale,
          realisation.statut === "En cours" ? "work.inProgress" : "work.delivered"
        ),
        creator: { "@id": `${SITE_URL}/#organization` },
        // Projet en cours : le lien mène au site du client, pas au projet.
        ...(realisation.statut === "Livré"
          ? { sameAs: realisation.liens.map((lien) => lien.url) }
          : {}),
        ...(realisation.captures.length > 0
          ? { image: realisation.captures.map((item) => `${SITE_URL}${item.src}`) }
          : {}),
      }}
    />
  );
}
