import type { Metadata } from "next";
import Link from "next/link";
import { BookCall } from "@/components/site/book-call";
import { FurtherReading } from "@/components/site/further-reading";
import { PageHero } from "@/components/site/page-hero";
import { Sheet } from "@/components/site/section";
import { ROUTES } from "@/config/site";
import { getConditionsContent } from "@/content/conditions-de-vente";
import { CONDITIONS_LINKS, FURTHER_TITLE } from "@/content/maillage";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { buildPageMetadata } from "@/lib/page-metadata";

const COPY = {
  fr: {
    summary: "Sommaire",
    pricingText: "Les prix de toutes les offres sont réunis au même endroit.",
    pricingLink: "Voir les tarifs",
  },
  en: {
    summary: "Contents",
    pricingText: "Prices for every offer are listed in one place.",
    pricingLink: "See pricing",
  },
} as const;

export function conditionsMetadata(locale: SiteLocale): Metadata {
  const content = getConditionsContent(locale);

  return buildPageMetadata({
    title: content.metaTitle,
    description: content.metaDescription,
    path: ROUTES.conditions,
    locale,
  });
}

/**
 * Page « Conditions de vente ». Le texte vient entièrement de
 * `src/content/conditions-de-vente.tsx` ; cette vue ne fait que la mise en
 * page : sommaire à gauche (collant sur ordinateur), une `section` par partie.
 */
export function ConditionsView({ locale }: { locale: SiteLocale }) {
  const content = getConditionsContent(locale);
  const href = linkLocalizer(locale);
  const copy = COPY[locale];

  return (
    <>
      <PageHero
        locale={locale}
        long
        title={content.h1}
        crumbs={[{ name: content.h1, path: ROUTES.conditions }]}
      />

      <Sheet id="conditions">
        <div className="mx-auto max-w-(--container-sheet) px-5 py-16 sm:px-8 sm:py-24">
          <div className="rich max-w-[58ch] text-lead font-medium">{content.intro}</div>

          <div className="mt-14 grid gap-x-16 gap-y-12 lg:mt-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.2fr)]">
            <nav aria-labelledby="conditions-sommaire" className="lg:sticky lg:top-28 lg:self-start">
              <h2 id="conditions-sommaire" className="text-title-sm">
                {copy.summary}
              </h2>
              <ol className="mt-4 border-t-2 border-ice-line">
                {content.sections.map((section) => (
                  <li key={section.id} className="border-b-2 border-ice-line">
                    <a
                      href={`#${section.id}`}
                      className="flex min-h-11 items-center py-2 font-semibold underline-offset-4 hover:text-electric hover:underline"
                    >
                      {section.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="space-y-14">
              {content.sections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  aria-labelledby={`${section.id}-titre`}
                  className="scroll-mt-28"
                >
                  <h2 id={`${section.id}-titre`} className="text-title-sm">
                    {section.title}
                  </h2>
                  <div className="rich mt-4 max-w-[62ch]">{section.body}</div>
                </section>
              ))}

              <p className="rounded-panel bg-ice-deep p-7 text-lead sm:p-10">
                {copy.pricingText}{" "}
                <Link href={href(ROUTES.pricing)} className="link">
                  {copy.pricingLink}
                </Link>
              </p>

              <FurtherReading
                id="plus-loin"
                locale={locale}
                groups={[
                  {
                    title: FURTHER_TITLE[locale],
                    links: CONDITIONS_LINKS.map((link) => ({
                      to: link.to,
                      label: link.label[locale],
                    })),
                  },
                ]}
              />
            </div>
          </div>
        </div>
      </Sheet>
      <BookCall locale={locale} />
    </>
  );
}
