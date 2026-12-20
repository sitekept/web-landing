import type { ReactNode } from "react";
import { Sheet } from "@/components/site/section";
import { ANNUAL_DISCOUNT, formatPercent, type OfferId } from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { cn } from "@/lib/utils";
import { ComparisonTable, PANEL, type PricingTone } from "./comparison-table";
import { getPricingCopy } from "./copy";
import { ConditionsLink, IncludedList, Notes } from "./notes";
import { OfferActions, OfferPrice } from "./offer-parts";

/**
 * Sélecteur « Mensuel / Annuel », au-dessus des grilles d'abonnement.
 *
 * Deux boutons radio natifs : les flèches du clavier passent de l'un à
 * l'autre et l'état est annoncé par le navigateur. Le choix agit en CSS seul
 * sur tous les prix placés dans `.pricing-billing` (`pricing.css`) ; sans
 * JavaScript, la page s'affiche en mensuel et le sélecteur fonctionne quand
 * même.
 *
 * La pastille reste collée sous l'en-tête pendant qu'on parcourt les
 * abonnements : elle est posée dans une boîte sans hauteur, enfant direct de
 * `.pricing-billing`.
 */
export function BillingSwitch({ locale }: { locale: SiteLocale }) {
  const copy = getPricingCopy(locale).billing;
  const discount = formatPercent(ANNUAL_DISCOUNT, locale);
  const option =
    "billing-option flex min-h-11 cursor-pointer items-center rounded-full px-4 text-base font-bold";

  return (
    <>
      <div className="billing-switch pointer-events-none sticky top-24 z-30 h-0 px-5 sm:px-8">
        <div className="relative mx-auto max-w-7xl">
          <fieldset
            aria-describedby="facturation-aide"
            className="pointer-events-auto absolute right-0 top-0 rounded-full bg-night-raised p-1 shadow-[0_14px_32px_-14px_rgb(6_3_38/0.8)] ring-2 ring-night-line"
          >
            <legend className="sr-only">{copy.legend}</legend>
            <div className="flex gap-1">
              <label className={option}>
                <input
                  type="radio"
                  name="facturation"
                  value="monthly"
                  defaultChecked
                  className="sr-only"
                />
                {copy.monthly}
              </label>
              <label className={option}>
                <input type="radio" name="facturation" value="annual" className="sr-only" />
                {copy.annual(discount)}
              </label>
            </div>
          </fieldset>
        </div>
      </div>
      <div id="abonnements" className="scroll-mt-28 px-5 pb-12 pt-20 sm:px-8 sm:pb-16 lg:pt-0">
        <div className="mx-auto grid max-w-7xl gap-x-16 gap-y-5 lg:grid-cols-[minmax(0,1fr)_26rem]">
          <h2 className="max-w-[16ch] text-title">{copy.title}</h2>
          <div className="max-w-[62ch] text-base text-mist lg:pt-[4.5rem]">
            <p id="facturation-aide">{copy.help(discount)}</p>
            <p className="mt-1">
              <ConditionsLink locale={locale} anchor="paiement-annuel" section={copy.link} />
            </p>
          </div>
        </div>
      </div>
    </>
  );
}

/**
 * Offre seule, sans comparatif : ce qu'elle comprend à gauche, son prix et ses
 * deux actions à droite.
 */
export function OfferBand({
  locale,
  id,
  tone,
  heading,
  lead,
  includes,
  priceNote,
  children,
}: {
  locale: SiteLocale;
  id: OfferId;
  tone: PricingTone;
  /** Le titre, avec son niveau (`h2` ou `h3`) choisi par la section. */
  heading: ReactNode;
  lead?: string;
  includes: string[];
  priceNote?: string;
  children?: ReactNode;
}) {
  const soft = tone === "night" ? "text-mist" : "text-ink-soft";

  return (
    <div
      className={cn(
        "grid gap-x-14 gap-y-8 rounded-panel p-6 sm:p-10 lg:grid-cols-[minmax(0,1fr)_18rem]",
        PANEL[tone]
      )}
    >
      <div>
        {heading}
        {lead ? <p className={cn("mt-4 max-w-[52ch]", soft)}>{lead}</p> : null}
        <IncludedList items={includes} locale={locale} className="mt-6" />
        {children}
      </div>
      <div>
        <p>
          <OfferPrice id={id} locale={locale} large />
        </p>
        {priceNote ? <p className={cn("mt-2 text-base", soft)}>{priceNote}</p> : null}
        <OfferActions id={id} locale={locale} className="mt-6" />
      </div>
    </div>
  );
}

/** Feuille claire : les trois formules de maintenance, puis le SEO / GEO / AEO. */
export function MaintenanceAndSeo({ locale }: { locale: SiteLocale }) {
  const { maintenance, seo } = getPricingCopy(locale);

  return (
    <Sheet id="abonnements-site">
      <div className="mx-auto max-w-(--container-sheet) space-y-20 px-5 py-16 sm:px-8 sm:py-24 lg:space-y-28">
        <section
          id="maintenance"
          aria-labelledby="maintenance-titre"
          className="scroll-mt-28"
        >
          <h2 id="maintenance-titre" className="text-title">
            {maintenance.title}
          </h2>
          <p className="mt-5 max-w-[52ch] text-lead text-ink-soft">{maintenance.lead}</p>
          <div className="mt-8 lg:mt-6">
            <ComparisonTable
              locale={locale}
              group="maintenance"
              tone="sheet"
              caption={maintenance.caption}
            />
          </div>
          <Notes notes={maintenance.notes} className="text-ink-soft">
            <ConditionsLink locale={locale} anchor="maintenance" section={maintenance.link} />
          </Notes>
        </section>

        <section id="seo-geo" aria-labelledby="seo-geo-titre" className="scroll-mt-28">
          <OfferBand
            locale={locale}
            id="seo-geo"
            tone="sheet"
            heading={
              <h2 id="seo-geo-titre" className="text-title">
                {seo.title}
              </h2>
            }
            lead={seo.lead}
            includes={seo.includes}
          >
            <Notes notes={[seo.note]} className="text-ink-soft">
              <ConditionsLink locale={locale} anchor="seo-geo" section={seo.link} />
            </Notes>
          </OfferBand>
        </section>
      </div>
    </Sheet>
  );
}
