import type { Metadata } from "next";
import { BookCall } from "@/components/site/book-call";
import { FurtherReading } from "@/components/site/further-reading";
import { Method } from "@/components/site/method";
import { PageHero } from "@/components/site/page-hero";
import { RealisationGrid } from "@/components/site/realisation-card";
import { Section } from "@/components/site/section";
import { ROUTES } from "@/config/site";
import { FURTHER_TITLE, WORK_LIST_LINKS } from "@/content/maillage";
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
      <Section
        id="liste"
        className="pb-0 pt-0 sm:pb-0 sm:pt-0"
        aria-labelledby="liste-titre"
      >
        <h2 id="liste-titre" className="sr-only">
          {getMessage(locale, "work.listTitle")}
        </h2>
        <RealisationGrid realisations={getRealisations()} locale={locale} />
      </Section>
      <Method locale={locale} />
      <Section id="liens" className="pb-0 pt-0 sm:pb-0 sm:pt-0">
        <FurtherReading
          id="plus-loin"
          locale={locale}
          tone="page"
          className="max-w-[42rem]"
          groups={[
            {
              title: FURTHER_TITLE[locale],
              links: WORK_LIST_LINKS.map((link) => ({ to: link.to, label: link.label[locale] })),
            },
          ]}
        />
      </Section>
      <BookCall locale={locale} />
    </>
  );
}
