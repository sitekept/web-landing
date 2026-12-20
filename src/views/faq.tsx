import type { Metadata } from "next";
import Link from "next/link";
import { BookCall } from "@/components/site/book-call";
import { PageHero } from "@/components/site/page-hero";
import { Sheet } from "@/components/site/section";
import { FaqJsonLd } from "@/components/structured-data";
import { ROUTES } from "@/config/site";
import { getFaqContent } from "@/content/faq";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { buildPageMetadata } from "@/lib/page-metadata";
import { getMessage } from "@/lib/site-messages";

const COPY = {
  fr: {
    summary: "Thèmes",
    more: "Pour aller plus loin :",
  },
  en: {
    summary: "Topics",
    more: "To go further:",
  },
} as const;

export function faqMetadata(locale: SiteLocale): Metadata {
  const content = getFaqContent(locale);

  return buildPageMetadata({
    title: content.metaTitle,
    description: content.metaDescription,
    path: ROUTES.faq,
    locale,
  });
}

/**
 * Page FAQ : un thème par section, des `<details>` natifs (les réponses sont
 * dans le HTML, lisibles sans JavaScript) et un seul bloc JSON-LD `FAQPage`
 * pour toute la page.
 */
export function FaqView({ locale }: { locale: SiteLocale }) {
  const content = getFaqContent(locale);
  const href = linkLocalizer(locale);
  const t = (key: string) => getMessage(locale, key);
  const copy = COPY[locale];

  return (
    <>
      <FaqJsonLd
        items={content.themes.flatMap((theme) =>
          theme.items.map((item) => ({
            question: item.question,
            answer: item.answerText,
          }))
        )}
      />
      <PageHero
        locale={locale}
        title={content.h1}
        lead={content.lead}
        crumbs={[{ name: t("navigation.faq"), path: ROUTES.faq }]}
      />

      <Sheet id="questions">
        <div className="mx-auto max-w-(--container-sheet) px-5 py-section sm:px-8">
          <nav aria-labelledby="faq-sommaire">
            <h2 id="faq-sommaire" className="text-title-sm">
              {copy.summary}
            </h2>
            <ul className="mt-4 flex flex-wrap gap-3">
              {content.themes.map((theme) => (
                <li key={theme.id}>
                  <a href={`#${theme.id}`} className="btn btn-ice">
                    {theme.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="mt-20 space-y-20 lg:mt-28 lg:space-y-28">
            {content.themes.map((theme) => (
              <section
                key={theme.id}
                id={theme.id}
                aria-labelledby={`${theme.id}-titre`}
                className="grid scroll-mt-28 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16"
              >
                <h2 id={`${theme.id}-titre`} className="max-w-[12ch] text-title">
                  {theme.title}
                </h2>
                <div className="border-t-2 border-ice-line">
                  {theme.items.map((item) => (
                    <details
                      key={item.id}
                      id={item.id}
                      className="group scroll-mt-28 border-b-2 border-ice-line"
                    >
                      <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 [&::-webkit-details-marker]:hidden">
                        <h3 className="text-xl leading-snug tracking-tight">
                          {item.question}
                        </h3>
                        <span
                          aria-hidden="true"
                          className="relative size-5 shrink-0 before:absolute before:inset-x-0 before:top-[calc(50%-1.5px)] before:h-[3px] before:rounded-full before:bg-current after:absolute after:inset-y-0 after:left-[calc(50%-1.5px)] after:w-[3px] after:rounded-full after:bg-current group-open:rotate-45 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-settle"
                        />
                      </summary>
                      <div className="rich max-w-[62ch] pb-6 text-ink-soft">
                        {item.answer}
                      </div>
                    </details>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <p className="mt-20 text-lead lg:mt-28">
            {copy.more}{" "}
            <Link href={href(ROUTES.pricing)} className="link">
              {t("navigation.pricing")}
            </Link>
            ,{" "}
            <Link href={href(ROUTES.conditions)} className="link">
              {t("footer.conditions")}
            </Link>
            .
          </p>
        </div>
      </Sheet>
      <BookCall locale={locale} />
    </>
  );
}
