import { getImageProps } from "next/image";
import type { CSSProperties } from "react";
import { storyStills } from "@/content/accueil";
import type { ServiceBannerKind } from "@/content/services";
import type { LocalizedText, SiteLocale } from "@/i18n/locale";
import { FRAMES, WIDE_QUERY, type BannerFormat } from "./frames";
import "./service-banner.css";

export { BannerScene } from "./banner-scene";

/**
 * Ce que montre chaque image. `localized` : du texte s'y lit. Mêmes scènes que
 * les images fixes de l'accueil, donc mêmes textes alternatifs.
 */
const STILLS: Record<ServiceBannerKind, { localized: boolean; alt: LocalizedText }> = {
  laptop: storyStills.shop,
  panels: {
    localized: true,
    alt: {
      fr: "Un back-office : les commandes avec leurs produits et leur état, le nombre de commandes en attente et le stock à écouler.",
      en: "A back office: orders with their products and status, the number of pending orders and the stock to clear.",
    },
  },
  sphere: storyStills.sphere,
  phone: storyStills.ads,
};

/** Largeur et hauteur des fichiers de `public/services/`, en pixels. */
function fileSize(kind: ServiceBannerKind, format: BannerFormat) {
  const ratio = ratioOf(kind, format);
  // Le double de la largeur affichée (cadre haut de 36rem au plus), ou 1600.
  const width = format === "compact" ? 960 : Math.min(1600, Math.round(2 * 576 * ratio));
  return { width, height: Math.round(width / ratio) };
}

function ratioOf(kind: ServiceBannerKind, format: BannerFormat) {
  const [width, height] = FRAMES[kind][format];
  return width / height;
}

/**
 * L'élément 3D d'une page service. Rendu par le serveur : une vraie image de la
 * scène au repos, dans un cadre aux proportions réservées. `BannerScene`, à
 * poser après lui dans le même parent, met la 3D à sa place une fois la page
 * chargée ; sinon l'image reste.
 */
export function ServiceBanner({
  kind,
  locale,
}: {
  kind: ServiceBannerKind;
  locale: SiteLocale;
}) {
  const { localized, alt } = STILLS[kind];
  const source = (format: BannerFormat, sizes: string) =>
    getImageProps({
      src: `/services/${kind}${localized ? `-${locale}` : ""}-${format}.webp`,
      alt: alt[locale],
      ...fileSize(kind, format),
      sizes,
      loading: "eager",
      fetchPriority: "high",
    }).props;
  const wide = source("wide", "(width >= 80rem) 46.5rem, (width >= 64rem) 55vw, 92vw");
  const compact = source("compact", "100vw");
  const frame = {
    "--ratio-wide": ratioOf(kind, "wide"),
    "--ratio-compact": ratioOf(kind, "compact"),
  } as CSSProperties;

  return (
    <div data-service-banner={kind} className="service-banner" style={frame}>
      <picture>
        <source media={WIDE_QUERY} srcSet={wide.srcSet} sizes={wide.sizes} />
        {/* eslint-disable-next-line jsx-a11y/alt-text -- `getImageProps` donne l'image de `next/image`, `alt` compris. */}
        <img {...compact} />
      </picture>
    </div>
  );
}
