import { Section } from "@/components/site/section";
import {
  SOCIAL_AUTOMATION_FREE_MAINTENANCE_MONTHS,
  SOCIAL_AUTOMATION_SETUP_BUSINESS_DAYS,
} from "@/content/pricing";
import { businessDays } from "@/content/services/format";
import type { SiteLocale } from "@/i18n/locale";
import { ComparisonTable } from "./comparison-table";
import { getPricingCopy } from "./copy";
import { ConditionsLink, Notes } from "./notes";
import { OfferBand } from "./subscriptions";

/**
 * Réseaux sociaux : l'automatisation (payée une fois, le client crée ses
 * contenus), puis les trois packs de contenus créés par l'agence (comparatif).
 */
export function SocialSection({ locale }: { locale: SiteLocale }) {
  const copy = getPricingCopy(locale).reseaux;
  const { automation, packs } = copy;

  return (
    <Section
      id="reseaux"
      aria-labelledby="reseaux-titre"
      className="pb-6 pt-20 sm:pb-12 sm:pt-28"
    >
      <h2 id="reseaux-titre" className="text-title">
        {copy.title}
      </h2>

      <div className="mt-10">
        <OfferBand
          locale={locale}
          id="reseaux-automatisation"
          tone="night"
          heading={<h3 className="max-w-[22ch] text-title-sm">{automation.title}</h3>}
          includes={automation.includes(SOCIAL_AUTOMATION_FREE_MAINTENANCE_MONTHS)}
          priceNote={`${automation.once}. ${automation.setup(
            businessDays(SOCIAL_AUTOMATION_SETUP_BUSINESS_DAYS, locale)
          )}.`}
        />
      </div>

      <h3 className="mt-16 max-w-[22ch] text-title-sm lg:mt-20">{packs.title}</h3>
      <p className="mt-3 max-w-[52ch] text-mist">{packs.lead}</p>
      <div className="mt-8 lg:mt-6">
        <ComparisonTable
          locale={locale}
          group="contenus"
          tone="night"
          caption={packs.caption}
          cardHeading="h4"
        />
      </div>
      <Notes notes={packs.notes} className="text-mist">
        <ConditionsLink locale={locale} anchor="reseaux" section={copy.link} />
      </Notes>
    </Section>
  );
}
