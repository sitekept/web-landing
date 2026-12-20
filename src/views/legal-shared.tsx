import type { ReactNode } from "react";
import { PageHero } from "@/components/site/page-hero";
import { Sheet } from "@/components/site/section";
import type { SiteLocale } from "@/i18n/locale";

/** Date de dernière mise à jour commune aux trois pages légales. */
export function formatLegalUpdateDate(locale: SiteLocale): string {
  return locale === "fr" ? "1er janvier 2025" : "January 1, 2025";
}

/**
 * Gabarit des pages légales. Les versions anglaises sont des traductions de
 * courtoisie : c'est le texte français qui engage, et la page anglaise le dit.
 */
export function LegalPage({
  locale,
  title,
  updated,
  path,
  children,
}: {
  locale: SiteLocale;
  title: string;
  updated: string;
  path: string;
  children: ReactNode;
}) {
  return (
    <>
      <PageHero locale={locale} long title={title} crumbs={[{ name: title, path }]}>
        <p className="text-mist">{updated}</p>
        {locale === "en" ? (
          <p className="mt-2 max-w-[60ch] text-mist">
            This English version is provided for convenience. In the event of any
            discrepancy, the French version prevails.
          </p>
        ) : null}
      </PageHero>
      <Sheet>
        <div className="mx-auto max-w-(--container-sheet) px-5 py-16 sm:px-8 sm:py-24">
          <div className="prose-article">{children}</div>
        </div>
      </Sheet>
    </>
  );
}
