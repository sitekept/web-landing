import type { Metadata } from "next";
import { BookCall } from "@/components/site/book-call";
import { FaqHashOpener } from "@/components/site/faq-page/faq-hash-opener";
import { FaqSummary } from "@/components/site/faq-page/faq-summary";
import { FaqThemeSection } from "@/components/site/faq-page/faq-theme-section";
import { PageHero } from "@/components/site/page-hero";
import { Sheet } from "@/components/site/section";
import { FaqJsonLd } from "@/components/structured-data";
import { ROUTES } from "@/config/site";
import { getFaqContent } from "@/content/faq";
import type { SiteLocale } from "@/i18n/locale";
import { buildPageMetadata } from "@/lib/page-metadata";
import { getMessage } from "@/lib/site-messages";

/** Bloc final : la question qui n'est pas dans la liste se pose de vive voix. */
const CLOSING = {
  fr: {
    title: "Une autre question\u00a0?",
    text: "Réservez un appel ou écrivez sur WhatsApp\u00a0: on vous répond directement.",
  },
  en: {
    title: "Another question?",
    text: "Book a call or message us on WhatsApp: we answer you directly.",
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
 * Page FAQ. Le texte vient de `src/content/faq.tsx` ; cette vue fait la mise en
 * page : sommaire des thèmes (en tête sur mobile, collant sur ordinateur), une
 * `section` par thème, des `<details>` natifs lisibles sans JavaScript, et un
 * seul bloc JSON-LD `FAQPage` pour toutes les questions.
 */
export function FaqView({ locale }: { locale: SiteLocale }) {
  const content = getFaqContent(locale);
  const closing = CLOSING[locale];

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
        crumbs={[{ name: getMessage(locale, "navigation.faq"), path: ROUTES.faq }]}
      />

      <Sheet id="questions">
        <div className="mx-auto grid max-w-(--container-sheet) gap-x-16 gap-y-14 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]">
          <FaqSummary themes={content.themes} locale={locale} />
          <div className="space-y-16 lg:space-y-24">
            {content.themes.map((theme) => (
              <FaqThemeSection key={theme.id} theme={theme} locale={locale} />
            ))}
          </div>
        </div>
      </Sheet>
      <BookCall locale={locale} title={closing.title} text={closing.text} />
      <FaqHashOpener />
    </>
  );
}
