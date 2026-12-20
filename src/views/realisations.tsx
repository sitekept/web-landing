import type { Metadata } from "next";
import { BookCall } from "@/components/site/book-call";
import { PageHero } from "@/components/site/page-hero";
import { RealisationGrid } from "@/components/site/realisation-card";
import { Section } from "@/components/site/section";
import { ROUTES } from "@/config/site";
import type { SiteLocale } from "@/i18n/locale";
import { getRealisations } from "@/lib/content/realisations";
import { buildPageMetadata } from "@/lib/page-metadata";
import { getMessage } from "@/lib/site-messages";

export function realisationsMetadata(locale: SiteLocale): Metadata {
  return buildPageMetadata({
    title: getMessage(locale, "work.metaTitle"),
    description: getMessage(locale, "work.metaDescription"),
    path: ROUTES.work,
    locale,
  });
}

export function RealisationsView({ locale }: { locale: SiteLocale }) {
  return (
    <>
      <PageHero
        locale={locale}
        title={getMessage(locale, "work.title")}
        lead={getMessage(locale, "work.lead")}
        crumbs={[{ name: getMessage(locale, "navigation.work"), path: ROUTES.work }]}
      />
      <Section id="liste" className="pt-0 sm:pt-0" aria-labelledby="liste-titre">
        <h2 id="liste-titre" className="sr-only">
          {getMessage(locale, "work.listTitle")}
        </h2>
        <RealisationGrid realisations={getRealisations()} locale={locale} actions />
      </Section>
      <BookCall locale={locale} />
    </>
  );
}
