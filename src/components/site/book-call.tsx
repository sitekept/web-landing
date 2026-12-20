import { Section } from "@/components/site/section";
import { BookButton } from "@/components/site/book-button";
import type { SiteLocale } from "@/i18n/locale";
import { getMessage } from "@/lib/site-messages";

/** Dernière section des pages : une phrase, un bouton. */
export function BookCall({
  locale,
  title,
  text,
}: {
  locale: SiteLocale;
  title?: string;
  text?: string;
}) {
  return (
    <Section id="contact" aria-labelledby="contact-titre">
      <h2 id="contact-titre" className="reveal max-w-[16ch] text-hero">
        {title ?? getMessage(locale, "bookCall.title")}
      </h2>
      <p className="mt-6 max-w-[46ch] text-lead text-mist">
        {text ?? getMessage(locale, "bookCall.text")}
      </p>
      <BookButton locale={locale} large className="mt-10" />
    </Section>
  );
}
