import {
  COMPARISON_GROUPS,
  OFFERS,
  type ComparisonGroup,
  type ComparisonGroupId,
  type OfferId,
} from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { cn } from "@/lib/utils";
import { getPricingCopy } from "./copy";
import { Mark, OfferActions, OfferPrice } from "./offer-parts";

/** Fond sur lequel le tableau est posé : la page (blanche) ou une feuille marine. */
export type PricingTone = "page" | "sheet";

/**
 * Sur le blanc de la page, le panneau est bleu marine ; dans une feuille, déjà
 * marine, il prend le second niveau de bleu. `pricing-*` : voir `pricing.css`.
 */
export const PANEL = {
  page: "pricing-marine bg-night",
  sheet: "pricing-marine bg-night-high",
} as const satisfies Record<PricingTone, string>;

/** Offres mises en avant : « Site + CRM » et les formules « Pro », en bleu vif. */
const FEATURED: ReadonlySet<OfferId> = new Set<OfferId>([
  "site-crm",
  "maintenance-pro",
  "contenus-pro",
]);

const panelFor = (id: OfferId, tone: PricingTone) =>
  FEATURED.has(id) ? "pricing-vif bg-electric" : PANEL[tone];

interface ComparisonTableProps {
  locale: SiteLocale;
  group: ComparisonGroupId;
  tone: PricingTone;
  /** Phrase de la balise `caption`, visible au-dessus du tableau. */
  caption: string;
  /** Ligne de texte sous le prix : le délai de livraison, par exemple. */
  info?: { label: string; value: (id: OfferId) => string };
  /** Niveau du titre de chaque carte : sous un `h2` (défaut) ou sous un `h3`. */
  cardHeading?: "h3" | "h4";
}

/**
 * Comparatif d'un groupe d'offres, à partir de `COMPARISON_GROUPS`.
 *
 * Deux rendus du même contenu, un seul visible à la fois :
 *  - à partir de `lg`, un vrai tableau (`caption`, `th scope`), une colonne par
 *    offre ;
 *  - en dessous, une carte par offre, chacune avec la liste complète des
 *    lignes : rien ne dépasse de l'écran.
 * Le rendu masqué est en `display: none` : il n'est ni lu ni atteint au clavier.
 */
export function ComparisonTable(props: ComparisonTableProps) {
  return (
    <>
      <ComparisonGrid {...props} />
      <ComparisonCards {...props} />
    </>
  );
}

function ComparisonGrid({ locale, group, tone, caption, info }: ComparisonTableProps) {
  const copy = getPricingCopy(locale);
  const { offers, rows }: ComparisonGroup = COMPARISON_GROUPS[group];
  const column = (id: OfferId) => cn("px-6", panelFor(id, tone));
  const line = "border-b-2 border-night-line";
  const rowHeader = cn(line, "py-4 pr-6 align-top font-semibold leading-snug");

  return (
    // Marges négatives : l'espace entre colonnes ne décale pas le tableau.
    <div className="-mx-3 hidden lg:block">
      <table className="w-full table-fixed border-separate border-spacing-x-3 border-spacing-y-0 text-left">
        <caption className="max-w-[64ch] caption-top px-3 pb-8 text-left text-mist">
          {caption}
        </caption>
        <colgroup>
          <col className="w-[31%]" />
          <col span={3} />
        </colgroup>
        <thead>
          <tr>
            <th scope="col">
              <span className="sr-only">{copy.featureColumn}</span>
            </th>
            {offers.map((id) => (
              <th
                key={id}
                scope="col"
                className={cn(
                  column(id),
                  "rounded-t-lg pb-3 pt-7 align-bottom text-xl font-extrabold leading-tight tracking-tight"
                )}
              >
                {OFFERS[id].label[locale]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th
              scope="row"
              className={cn(!info && line, "pb-5 pr-6 align-bottom font-semibold text-mist")}
            >
              {copy.priceRow}
            </th>
            {offers.map((id) => (
              <td key={id} className={cn(column(id), !info && line, "pb-5 align-bottom")}>
                <OfferPrice id={id} locale={locale} />
              </td>
            ))}
          </tr>
          {info ? (
            <tr>
              <th scope="row" className={cn(line, "pb-5 pr-6 align-top font-semibold text-mist")}>
                {info.label}
              </th>
              {offers.map((id) => (
                <td key={id} className={cn(column(id), line, "pb-5 align-top text-base text-mist")}>
                  {info.value(id)}
                </td>
              ))}
            </tr>
          ) : null}
          {rows.map((row) => (
            <tr key={row.id}>
              <th scope="row" className={rowHeader}>
                {row.label[locale]}
                {row.detail ? (
                  <span className="mt-1 block text-base font-normal leading-normal text-mist">
                    {row.detail[locale]}
                  </span>
                ) : null}
              </th>
              {row.cells.map((cell, index) => (
                <td key={offers[index]} className={cn(column(offers[index]), line, "py-4 align-top leading-snug")}>
                  <Mark cell={cell} locale={locale} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <td />
            {offers.map((id) => (
              <td
                key={id}
                className={cn(
                  column(id),
                  "rounded-b-lg pb-5 pt-6 align-top"
                )}
              >
                <OfferActions id={id} locale={locale} />
              </td>
            ))}
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function ComparisonCards({
  locale,
  group,
  tone,
  caption,
  info,
  cardHeading: CardHeading = "h3",
}: ComparisonTableProps) {
  const { offers, rows }: ComparisonGroup = COMPARISON_GROUPS[group];
  const colon = locale === "fr" ? "\u00a0: " : ": ";

  return (
    <div className="lg:hidden">
      <p className="max-w-[62ch] text-mist">{caption}</p>
      <ul className="mt-6 grid gap-4">
        {offers.map((id, index) => (
          <li
            key={id}
            className={cn(
              "grid gap-x-8 gap-y-5 rounded-lg p-5 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:p-7",
              panelFor(id, tone)
            )}
          >
            <div>
              <CardHeading className="text-xl font-extrabold leading-tight tracking-tight">
                {OFFERS[id].label[locale]}
              </CardHeading>
              <p className="mt-3">
                <OfferPrice id={id} locale={locale} />
              </p>
              {info ? <p className="mt-2 text-base text-mist">{info.value(id)}</p> : null}
            </div>
            <ul className={"border-t-2 border-night-line sm:row-span-2"}>
              {rows.map((row) => {
                const cell = row.cells[index];
                const included = cell !== false;

                return (
                  <li
                    key={row.id}
                    className={cn(
                      "flex gap-2 border-b-2 border-night-line py-3 leading-snug",
                      !included && "text-mist"
                    )}
                  >
                    <Mark cell={included} locale={locale} />
                    <span>
                      <span className={included ? "font-semibold" : undefined}>
                        {row.label[locale]}
                        {typeof cell === "object" ? `${colon}${cell[locale]}` : null}
                      </span>
                      {row.detail ? (
                        <span className="mt-0.5 block text-base text-mist">
                          {row.detail[locale]}
                        </span>
                      ) : null}
                    </span>
                  </li>
                );
              })}
            </ul>
            <OfferActions id={id} locale={locale} className="sm:self-start" />
          </li>
        ))}
      </ul>
    </div>
  );
}
