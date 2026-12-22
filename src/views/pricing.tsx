import type { Metadata } from "next";
import { BookCall } from "@/components/site/book-call";
import { FurtherReading } from "@/components/site/further-reading";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import { AdsSection, ConditionsPanel } from "@/components/site/pricing/ads-section";
import { getPricingCopy } from "@/components/site/pricing/copy";
import { PricingBackdrop } from "@/components/site/pricing/pricing-backdrop";
import { PricingIndex } from "@/components/site/pricing/pricing-index";
import { SitesSection } from "@/components/site/pricing/sites-section";
import { SocialSection } from "@/components/site/pricing/social-section";
import {
  BillingSwitch,
  MaintenanceAndSeo,
} from "@/components/site/pricing/subscriptions";
import "@/components/site/pricing/pricing.css";
import { ROUTES } from "@/config/site";
import { PRICING_GUIDES, PRICING_LINKS } from "@/content/maillage";
import { ANNUAL_DISCOUNT, formatOfferPrice, formatPercent } from "@/content/pricing";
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
 * « Mensuel / Annuel », maintenance, SEO / GEO / AEO, réseaux), les pubs, le
 * renvoi vers les Conditions de vente et le bloc « Pour aller plus loin » (FAQ,
 * offres par métier, réalisations, un article par famille d'offres).
 *
 * `.pricing-billing` entoure le sélecteur et toutes les grilles qu'il
 * commande : c'est la portée du `:has()` de `pricing.css`.
 *
 * `data-page-claire` est le seul marqueur du thème blanc de cette page, en-tête
 * compris : `pricing.css` y inverse les jetons de couleur. Il part avec la vue.
 */
export function PricingView({ locale }: { locale: SiteLocale }) {
  const copy = getPricingCopy(locale);

  return (
    <div data-page-claire>
      <PricingBackdrop />
      <PageHero
        locale={locale}
        compact
        title={copy.h1}
        lead={copy.lead(formatPercent(ANNUAL_DISCOUNT, locale))}
        crumbs={[{ name: getMessage(locale, "navigation.pricing"), path: ROUTES.pricing }]}
      >
        <PricingIndex locale={locale} />
      </PageHero>

      <SitesSection locale={locale} />

      <div className="pricing-billing pb-16">
        <BillingSwitch locale={locale} />
        <MaintenanceAndSeo locale={locale} />
        <SocialSection locale={locale} />
      </div>

      <AdsSection locale={locale} />
      <ConditionsPanel locale={locale} />
      <Section id="plus-loin" className="pb-0 pt-16 sm:pb-0 sm:pt-20">
        <FurtherReading
          id="plus-loin-titre"
          locale={locale}
          tone="page"
          groups={[PRICING_LINKS, PRICING_GUIDES].map((group) => ({
            title: group.title[locale],
            links: group.links.map((link) => ({ to: link.to, label: link.label[locale] })),
          }))}
        />
      </Section>
      <BookCall locale={locale} />
    </div>
  );
}
