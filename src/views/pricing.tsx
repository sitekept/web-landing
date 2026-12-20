import type { Metadata } from "next";
import { BookCall } from "@/components/site/book-call";
import { PageHero } from "@/components/site/page-hero";
import { AdsSection, ConditionsPanel } from "@/components/site/pricing/ads-section";
import { getPricingCopy } from "@/components/site/pricing/copy";
import { PricingIndex } from "@/components/site/pricing/pricing-index";
import { SitesSection } from "@/components/site/pricing/sites-section";
import { SocialSection } from "@/components/site/pricing/social-section";
import {
  BillingSwitch,
  MaintenanceAndSeo,
} from "@/components/site/pricing/subscriptions";
import "@/components/site/pricing/pricing.css";
import { ROUTES } from "@/config/site";
import { formatOfferPrice } from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { buildPageMetadata } from "@/lib/page-metadata";
import { getMessage } from "@/lib/site-messages";

export function pricingMetadata(locale: SiteLocale): Metadata {
  const copy = getPricingCopy(locale);

  return buildPageMetadata({
    title: copy.metaTitle,
    description: copy.metaDescription(
      formatOfferPrice("site", locale),
      formatOfferPrice("site-crm", locale)
    ),
    path: ROUTES.pricing,
    locale,
  });
}

/**
 * Page Tarifs. Composant serveur, sans JavaScript propre : la vue fixe l'ordre
 * des blocs, les textes sont dans `src/components/site/pricing/copy-*.ts` et
 * tous les montants viennent de `src/content/pricing.ts`.
 *
 * Ordre : en-tête et sommaire, sites, puis les abonnements (sélecteur
 * « Mensuel / Annuel », maintenance, SEO / GEO / AEO, réseaux), les pubs et le
 * renvoi vers les Conditions de vente.
 *
 * `.pricing-billing` entoure le sélecteur et toutes les grilles qu'il
 * commande : c'est la portée du `:has()` de `pricing.css`.
 */
export function PricingView({ locale }: { locale: SiteLocale }) {
  const copy = getPricingCopy(locale);

  return (
    <>
      <PageHero
        locale={locale}
        compact
        title={copy.h1}
        lead={copy.lead}
        crumbs={[{ name: getMessage(locale, "navigation.pricing"), path: ROUTES.pricing }]}
      >
        <PricingIndex locale={locale} />
      </PageHero>

      <SitesSection locale={locale} />

      {/* La marge basse laisse la pastille du sélecteur finir sa course dans ce bloc. */}
      <div className="pricing-billing pb-16">
        <BillingSwitch locale={locale} />
        <MaintenanceAndSeo locale={locale} />
        <SocialSection locale={locale} />
      </div>

      <AdsSection locale={locale} />
      <ConditionsPanel locale={locale} />
      <BookCall locale={locale} />
    </>
  );
}
