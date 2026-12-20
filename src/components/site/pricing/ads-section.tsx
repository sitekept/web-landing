import Link from "next/link";
import { Section, Sheet } from "@/components/site/section";
import {
  ADS_BUDGET_RATE,
  ADS_EXAMPLE_BUDGET_CENTS,
  CONDITIONS_PATH,
  adsMonthlyFeeCents,
  formatEuro,
  formatPerMonth,
  formatPercent,
} from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { getPricingCopy } from "./copy";
import { ConditionsLink, Notes } from "./notes";
import { OfferActions, OfferPrice } from "./offer-parts";

/**
 * Gestion des pubs payantes : le minimum mensuel, la part du budget, et
 * l'exemple chiffré, calculé par `adsMonthlyFeeCents`.
 */
export function AdsSection({ locale }: { locale: SiteLocale }) {
  const copy = getPricingCopy(locale).pubs;
  const steps = [
    { value: formatEuro(ADS_EXAMPLE_BUDGET_CENTS, locale), label: copy.exampleBudget },
    { sign: "×", value: formatPercent(ADS_BUDGET_RATE, locale), label: copy.exampleRate },
    {
      sign: "=",
      value: formatPerMonth(adsMonthlyFeeCents(ADS_EXAMPLE_BUDGET_CENTS), locale),
      label: copy.exampleFee,
    },
  ];

  return (
    <Sheet id="pubs">
      <section
        aria-labelledby="pubs-titre"
        className="mx-auto grid max-w-(--container-sheet) gap-x-16 gap-y-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-2"
      >
        <div>
          <h2 id="pubs-titre" className="max-w-[14ch] text-title">
            {copy.title}
          </h2>
          <p className="mt-8">
            <OfferPrice id="pubs" locale={locale} large />
          </p>
          <p className="mt-2 max-w-[30ch] text-lead text-ink-soft">
            {copy.or(formatPercent(ADS_BUDGET_RATE, locale))}
          </p>
          <OfferActions id="pubs" locale={locale} className="mt-8 max-w-xs" />
        </div>

        <div>
          <div className="rounded-panel bg-ice-deep p-6 sm:p-10">
            <h3 className="text-xl">{copy.exampleTitle}</h3>
            <p className="mt-5 flex flex-wrap gap-x-5 gap-y-4">
              {steps.map((step) => (
                <span key={step.label} className="flex gap-x-5">
                  {step.sign ? (
                    <span className="text-title-sm font-extrabold text-electric">{step.sign}</span>
                  ) : null}
                  <span>
                    <span className="block whitespace-nowrap text-title-sm font-extrabold tracking-tight">
                      {step.value}
                    </span>
                    <span className="block max-w-[14ch] text-base leading-snug text-ink-soft">
                      {step.label}
                    </span>
                  </span>
                </span>
              ))}
            </p>
          </div>
          <div className="rich mt-8 max-w-[52ch]">
            <ul>
              {copy.points.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
          </div>
          <Notes notes={[copy.note]} className="text-ink-soft">
            <ConditionsLink locale={locale} anchor="pubs" section={copy.link} />
          </Notes>
        </div>
      </section>
    </Sheet>
  );
}

/** Renvoi bien visible vers les Conditions de vente, avec ses ancres utiles. */
export function ConditionsPanel({ locale }: { locale: SiteLocale }) {
  const copy = getPricingCopy(locale).conditions;
  const href = linkLocalizer(locale);

  return (
    <Section
      id="conditions"
      aria-labelledby="conditions-titre"
      className="pb-0 pt-20 sm:pt-28"
    >
      <div className="grid gap-x-16 gap-y-10 rounded-panel bg-electric p-7 sm:p-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
        <div>
          <h2 id="conditions-titre" className="max-w-[16ch] text-title">
            {copy.title}
          </h2>
          <p className="mt-5 max-w-[44ch] text-lead">{copy.text}</p>
          <Link href={href(CONDITIONS_PATH)} className="btn btn-night mt-8">
            {copy.button}
          </Link>
        </div>
        <nav aria-labelledby="conditions-ancres">
          <h3 id="conditions-ancres" className="text-xl">
            {copy.anchorsLabel}
          </h3>
          <ul className="mt-3 border-t-2 border-white/30">
            {Object.entries(copy.anchors).map(([anchor, label]) => (
              <li key={anchor} className="border-b-2 border-white/30">
                <Link
                  href={href(`${CONDITIONS_PATH}#${anchor}`)}
                  className="flex min-h-11 items-center justify-between gap-4 py-2 font-semibold underline-offset-4 hover:underline"
                >
                  {label}
                  <span aria-hidden="true">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </Section>
  );
}
