import type { ReactNode } from "react";
import { Section } from "@/components/site/section";
import { BookButton } from "@/components/site/book-button";
import { WhatsAppButton } from "@/components/site/whatsapp-button";
import type { SiteLocale } from "@/i18n/locale";
import { getMessage } from "@/lib/site-messages";

/**
 * Dernière section des pages : une phrase, « Réserver un appel » et WhatsApp.
 *
 * `children` remplace la phrase par un texte libre (paragraphes, liens) : les
 * pages service y mettent leur ligne de prix et leurs liens de fin.
 */
export function BookCall({
  locale,
  title,
  text,
  children,
}: {
  locale: SiteLocale;
  title?: string;
  text?: string;
  children?: ReactNode;
}) {
  return (
    <Section id="contact" aria-labelledby="contact-titre">
      <h2 id="contact-titre" className="reveal max-w-[16ch] text-hero">
        {title ?? getMessage(locale, "bookCall.title")}
      </h2>
      {children ? (
        <div className="rich mt-6 max-w-[52ch] text-lead text-mist">{children}</div>
      ) : (
        <p className="mt-6 max-w-[46ch] text-lead text-mist">
          {text ?? getMessage(locale, "bookCall.text")}
        </p>
      )}
      <div className="mt-10 flex flex-wrap items-center gap-3">
        <BookButton locale={locale} large />
        <WhatsAppButton locale={locale} large />
      </div>
    </Section>
  );
}
