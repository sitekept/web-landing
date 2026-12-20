import { ChevronDown } from "lucide-react";
import { Section } from "@/components/site/section";
import {
  DEPOSIT_RATE,
  SITE_CRM_DELIVERY_BUSINESS_DAYS,
  SITE_DELIVERY_BUSINESS_DAYS,
  formatOfferPrice,
  formatPercent,
  type OfferId,
} from "@/content/pricing";
import { businessDays } from "@/content/services/format";
import type { SiteLocale } from "@/i18n/locale";
import { cn } from "@/lib/utils";
import { ComparisonTable, PANEL } from "./comparison-table";
import { getPricingCopy } from "./copy";
import { ConditionsLink, Notes } from "./notes";
import { OfferActions } from "./offer-parts";

/**
 * Les trois offres de site (comparatif), les exemples d'IA dans un paragraphe
 * dépliable, l'option 3D et la règle de paiement.
 */
export function SitesSection({ locale }: { locale: SiteLocale }) {
  const copy = getPricingCopy(locale).sites;

  const delivery = (id: OfferId): string => {
    if (id === "site") {
      return copy.delivery(businessDays(SITE_DELIVERY_BUSINESS_DAYS, locale));
    }
    if (id === "site-crm") {
      return copy.delivery(businessDays(SITE_CRM_DELIVERY_BUSINESS_DAYS, locale));
    }
    return copy.quoteNote;
  };

  return (
    <Section
      id="sites"
      aria-labelledby="sites-titre"
      className="pb-20 pt-0 sm:pb-28 sm:pt-0"
    >
      <h2 id="sites-titre" className="text-title">
        {copy.title}
      </h2>
      <div className="mt-6 lg:mt-4">
        <ComparisonTable
          locale={locale}
          group="sites"
          tone="night"
          caption={copy.caption}
          info={{ label: copy.deliveryLabel, value: delivery }}
        />
      </div>

      <details className="pricing-details mt-10 border-y-2 border-night-line">
        <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-6 py-5 text-xl font-bold leading-snug [&::-webkit-details-marker]:hidden">
          <span>{copy.examplesSummary}</span>
          <ChevronDown aria-hidden="true" className="pricing-details-arrow size-6 shrink-0" />
        </summary>
        <div className="pb-7">
          <ul className="grid list-disc gap-x-12 gap-y-2 pl-5 marker:text-sky sm:grid-cols-2 lg:grid-cols-3">
            {copy.examples.map((example) => (
              <li key={example}>{example}</li>
            ))}
          </ul>
          <p className="mt-5 max-w-[68ch] text-base text-mist">{copy.examplesNote}</p>
        </div>
      </details>

      <div
        className={cn(
          "mt-10 grid items-center gap-x-10 gap-y-5 rounded-inset p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_auto_16rem]",
          PANEL.night
        )}
      >
        <div>
          <p className="text-base font-semibold text-mist">{copy.optionKicker}</p>
          <h3 className="text-title-sm">{copy.optionTitle}</h3>
        </div>
        <p className="text-title-sm font-extrabold tracking-tight">
          {copy.optionPrice(formatOfferPrice("3d", locale))}
        </p>
        <OfferActions id="3d" locale={locale} />
      </div>

      <Notes notes={[copy.payment(formatPercent(DEPOSIT_RATE, locale))]} className="mt-10 text-mist">
        <ConditionsLink locale={locale} anchor="paiement" section={copy.paymentLink} />
      </Notes>
    </Section>
  );
}
