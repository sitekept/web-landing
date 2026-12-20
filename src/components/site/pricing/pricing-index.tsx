import Link from "next/link";
import {
  CONDITIONS_PATH,
  formatOfferPrice,
  offerPriceParts,
} from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { getPricingCopy } from "./copy";

/**
 * La grille en un coup d'œil, dans l'en-tête : les cinq familles d'offres, le
 * prix d'entrée de chacune, et un lien vers sa section. Suivie du renvoi vers
 * les Conditions de vente.
 */
export function PricingIndex({ locale }: { locale: SiteLocale }) {
  const copy = getPricingCopy(locale);
  // « à partir de », tel que `pricing.ts` l'écrit pour le site internet.
  const from = offerPriceParts("site", locale).prefix;
  const price = (id: Parameters<typeof formatOfferPrice>[0], lowest = false) =>
    `${lowest ? `${from} ` : ""}${formatOfferPrice(id, locale)}`;

  const items = [
    { anchor: "sites", label: copy.indexItems.sites, price: price("site") },
    {
      anchor: "maintenance",
      label: copy.indexItems.maintenance,
      price: price("maintenance-essentiel", true),
    },
    { anchor: "seo-geo", label: copy.indexItems.seo, price: price("seo-geo") },
    {
      anchor: "reseaux",
      label: copy.indexItems.reseaux,
      price: price("contenus-essentiel", true),
    },
    { anchor: "pubs", label: copy.indexItems.pubs, price: price("pubs") },
  ];

  return (
    <>
      <nav aria-label={copy.indexLabel}>
        <ul className="grid border-t-2 border-night-line lg:grid-cols-5 lg:border-b-2">
          {items.map((item) => (
            <li
              key={item.anchor}
              className="border-b-2 border-night-line lg:border-b-0 lg:border-l-2 lg:first:border-l-0"
            >
              <a
                href={`#${item.anchor}`}
                className="flex min-h-11 flex-wrap items-baseline justify-between gap-x-4 py-3 hover:bg-night-raised lg:h-full lg:flex-col lg:justify-start lg:gap-y-1 lg:px-5 lg:py-5"
              >
                <span className="text-xl font-extrabold tracking-tight">{item.label}</span>
                <span data-price className="text-mist">{item.price}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <p className="mt-5 flex flex-wrap items-center gap-x-2 text-mist">
        <span>{copy.conditionsLine.before}</span>
        <Link
          href={linkLocalizer(locale)(CONDITIONS_PATH)}
          className="link inline-flex min-h-11 items-center text-white"
        >
          {copy.conditionsLine.link}
        </Link>
      </p>
    </>
  );
}
