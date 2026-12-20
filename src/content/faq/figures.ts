import { SITE } from "@/config/site";
import {
  ADS_BUDGET_RATE,
  ANNUAL_DISCOUNT,
  DEPOSIT_RATE,
  OFFERS,
  SITE_CRM_DELIVERY_BUSINESS_DAYS,
  SITE_DELIVERY_BUSINESS_DAYS,
  SOCIAL_AUTOMATION_FREE_MAINTENANCE_MONTHS,
  SOCIAL_AUTOMATION_SETUP_BUSINESS_DAYS,
  annualTotalCents,
  formatEuro,
  formatOfferPrice,
  formatPercent,
} from "@/content/pricing";
import { businessDays } from "@/content/services/format";
import type { SiteLocale } from "@/i18n/locale";

/**
 * Prix, taux et délais de la FAQ, déjà mis en forme dans la langue.
 *
 * Tout vient de `src/content/pricing.ts` : aucune réponse n'écrit un montant
 * ou un délai à la main. L'adresse e-mail vient de `src/config/site.ts`.
 */
export interface FaqFigures {
  /** « à partir de 1 000 € ». */
  site: string;
  /** « 1 000 € », sans « à partir de ». */
  siteAmount: string;
  siteCrm: string;
  siteCrmLabel: string;
  threeD: string;
  deposit: string;
  discount: string;
  adsRate: string;
  ads: string;
  siteDays: string;
  crmDays: string;
  socialDays: string;
  freeMonths: number;
  maintenanceEssentiel: string;
  maintenancePro: string;
  maintenancePremium: string;
  seoLabel: string;
  seo: string;
  /** Douze mensualités du suivi SEO, sans remise. */
  seoTwelveMonths: string;
  /** Le même suivi payé en une fois pour l'année. */
  seoAnnual: string;
  automation: string;
  contenusEssentiel: string;
  contenusPro: string;
  contenusPremium: string;
  email: string;
}

export function getFaqFigures(locale: SiteLocale): FaqFigures {
  const price = (id: keyof typeof OFFERS) => formatOfferPrice(id, locale);
  const seoMonthly = OFFERS["seo-geo"].amountCents;

  return {
    site: price("site"),
    siteAmount: formatEuro(OFFERS.site.amountCents, locale),
    siteCrm: price("site-crm"),
    siteCrmLabel: OFFERS["site-crm"].label[locale],
    threeD: price("3d"),
    deposit: formatPercent(DEPOSIT_RATE, locale),
    discount: formatPercent(ANNUAL_DISCOUNT, locale),
    adsRate: formatPercent(ADS_BUDGET_RATE, locale),
    ads: price("pubs"),
    siteDays: businessDays(SITE_DELIVERY_BUSINESS_DAYS, locale),
    crmDays: businessDays(SITE_CRM_DELIVERY_BUSINESS_DAYS, locale),
    socialDays: businessDays(SOCIAL_AUTOMATION_SETUP_BUSINESS_DAYS, locale),
    freeMonths: SOCIAL_AUTOMATION_FREE_MAINTENANCE_MONTHS,
    maintenanceEssentiel: price("maintenance-essentiel"),
    maintenancePro: price("maintenance-pro"),
    maintenancePremium: price("maintenance-premium"),
    seoLabel: OFFERS["seo-geo"].label[locale],
    seo: price("seo-geo"),
    seoTwelveMonths: formatEuro(seoMonthly * 12, locale),
    seoAnnual: formatEuro(annualTotalCents(seoMonthly), locale),
    automation: price("reseaux-automatisation"),
    contenusEssentiel: price("contenus-essentiel"),
    contenusPro: price("contenus-pro"),
    contenusPremium: price("contenus-premium"),
    email: SITE.email,
  };
}
