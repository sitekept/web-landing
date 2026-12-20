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

/** Fond sur lequel le tableau est posé : la page (bleu nuit) ou une feuille claire. */
export type PricingTone = "night" | "sheet";

/**
 * Sur le bleu nuit, un filet entoure chaque panneau : sans lui, il se
 * confondrait avec le dessin de fond de la page, de la même teinte.
 */
export const PANEL = {
  night: "border-2 border-night-line bg-night-raised",
  sheet: "bg-ice-deep",
} as const satisfies Record<PricingTone, string>;

const TONE = {
  night: {
    column: "border-x-2 border-night-line bg-night-raised",
    line: "border-night-line",
    soft: "text-mist",
  },
  sheet: {
    column: "bg-ice-deep",
    line: "border-ice-line",
    soft: "text-ink-soft",
  },
} as const satisfies Record<PricingTone, Record<string, string>>;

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
  const t = TONE[tone];
  const column = cn("px-6", t.column);
  const line = cn("border-b-2", t.line);
  const rowHeader = cn(line, "py-4 pr-6 align-top font-semibold leading-snug");

  return (
    // Marges négatives : l'espace entre colonnes ne décale pas le tableau.
    <div className="-mx-3 hidden lg:block">
      <table className="w-full table-fixed border-separate border-spacing-x-3 border-spacing-y-0 text-left">
        <caption className={cn("max-w-[64ch] caption-top px-3 pb-8 text-left", t.soft)}>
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
                  column,
                  "rounded-t-inset pb-3 pt-7 align-bottom text-xl font-extrabold leading-tight tracking-tight",
                  tone === "night" && "border-t-2"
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
              className={cn(!info && line, "pb-5 pr-6 align-bottom font-semibold", t.soft)}
            >
              {copy.priceRow}
            </th>
            {offers.map((id) => (
              <td key={id} className={cn(column, !info && line, "pb-5 align-bottom")}>
                <OfferPrice id={id} locale={locale} />
              </td>
            ))}
          </tr>
          {info ? (
            <tr>
              <th scope="row" className={cn(line, "pb-5 pr-6 align-top font-semibold", t.soft)}>
                {info.label}
              </th>
              {offers.map((id) => (
                <td key={id} className={cn(column, line, "pb-5 align-top text-base", t.soft)}>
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
                  <span className={cn("mt-1 block text-base font-normal leading-normal", t.soft)}>
                    {row.detail[locale]}
                  </span>
                ) : null}
              </th>
              {row.cells.map((cell, index) => (
                <td key={offers[index]} className={cn(column, line, "py-4 align-top leading-snug")}>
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
                  column,
                  "rounded-b-inset pb-5 pt-6 align-top",
                  tone === "night" && "border-b-2"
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
  const t = TONE[tone];
  const colon = locale === "fr" ? "\u00a0: " : ": ";

  return (
    <div className="lg:hidden">
      <p className={cn("max-w-[62ch]", t.soft)}>{caption}</p>
      <ul className="mt-6 grid gap-4">
        {offers.map((id, index) => (
          <li
            key={id}
            className={cn(
              "grid gap-x-8 gap-y-5 rounded-inset p-5 sm:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] sm:p-7",
              PANEL[tone]
            )}
          >
            <div>
              <CardHeading className="text-xl font-extrabold leading-tight tracking-tight">
                {OFFERS[id].label[locale]}
              </CardHeading>
              <p className="mt-3">
                <OfferPrice id={id} locale={locale} />
              </p>
              {info ? <p className={cn("mt-2 text-base", t.soft)}>{info.value(id)}</p> : null}
            </div>
            <ul className={cn("border-t-2 sm:row-span-2", t.line)}>
              {rows.map((row) => {
                const cell = row.cells[index];
                const included = cell !== false;

                return (
                  <li
                    key={row.id}
                    className={cn(
                      "flex gap-2 border-b-2 py-3 leading-snug",
                      t.line,
                      !included && t.soft
                    )}
                  >
                    <Mark cell={included} locale={locale} />
                    <span>
                      <span className={included ? "font-semibold" : undefined}>
                        {row.label[locale]}
                        {typeof cell === "object" ? `${colon}${cell[locale]}` : null}
                      </span>
                      {row.detail ? (
                        <span className={cn("mt-0.5 block text-base", t.soft)}>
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
