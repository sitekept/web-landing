import type { Metadata } from "next";
import { ROUTES } from "@/config/site";
import type { SiteLocale } from "@/i18n/locale";
import { getMessage } from "@/lib/site-messages";
import { LegalPage, formatLegalUpdateDate } from "@/views/legal-shared";
import { buildPageMetadata } from "@/lib/page-metadata";

export function legalNoticeMetadata(locale: SiteLocale): Metadata {
  return buildPageMetadata({
    title:
      locale === "fr"
        ? "Mentions légales | Sitekept"
        : "Legal notice | Sitekept",
    description:
      locale === "fr"
        ? "Mentions légales du site sitekept.com : éditeur, directeur de la publication, hébergeur et coordonnées de contact."
        : "Legal notice for the sitekept.com website: publisher, publication director, hosting provider and contact details.",
    path: "/mentions-legales",
    locale,
  });
}

export function LegalNoticeView({ locale }: { locale: SiteLocale }) {
  return (
    <LegalPage
      locale={locale}
      title={getMessage(locale, "legalNotice.title")}
      path={ROUTES.legal}
      updated={getMessage(locale, "legalNotice.lastUpdate", {
        date: formatLegalUpdateDate(locale),
      })}
    >
            <h2>
              1. {getMessage(locale, "legalNotice.sections.editor.title")}
            </h2>
            <p>
              {getMessage(locale, "legalNotice.sections.editor.content")}
            </p>
            <div className="space-y-2 rounded-inset bg-ice-deep p-6">
              <p>
                {getMessage(locale, "legalNotice.sections.editor.companyName")}
              </p>
              <p>
                {getMessage(locale, "legalNotice.sections.editor.legalForm")}
              </p>
              <p>
                {getMessage(locale, "legalNotice.sections.editor.siren")}
              </p>
              <p>
                {getMessage(locale, "legalNotice.sections.editor.vat")}
              </p>
              <p>
                {getMessage(locale, "legalNotice.sections.editor.address")}
              </p>
              <p>
                {getMessage(locale, "legalNotice.sections.editor.email")}
              </p>
              <p>
                {getMessage(locale, "legalNotice.sections.editor.phone")}
              </p>
              <p>
                {getMessage(
                  locale,
                  "legalNotice.sections.editor.publicationDirector"
                )}
              </p>
            </div>

            <h2>
              2. {getMessage(locale, "legalNotice.sections.hosting.title")}
            </h2>
            <p>
              {getMessage(locale, "legalNotice.sections.hosting.content")}
            </p>
            <div className="space-y-2 rounded-inset bg-ice-deep p-6">
              <p>
                {getMessage(locale, "legalNotice.sections.hosting.hostName")}
              </p>
              <p>
                {getMessage(locale, "legalNotice.sections.hosting.hostAddress")}
              </p>
            </div>

            <h2>
              3.{" "}
              {getMessage(
                locale,
                "legalNotice.sections.intellectualProperty.title"
              )}
            </h2>
            <p>
              {getMessage(
                locale,
                "legalNotice.sections.intellectualProperty.content"
              )}
            </p>

            <h2>
              4. {getMessage(locale, "legalNotice.sections.liability.title")}
            </h2>
            <p>
              {getMessage(locale, "legalNotice.sections.liability.content")}
            </p>

            <h2>
              5. {getMessage(locale, "legalNotice.sections.personalData.title")}
            </h2>
            <p>
              {getMessage(locale, "legalNotice.sections.personalData.content")}
            </p>

            <h2>
              6. {getMessage(locale, "legalNotice.sections.contact.title")}
            </h2>
            <p>
              {getMessage(locale, "legalNotice.sections.contact.content")}
            </p>
            <div className="space-y-2 rounded-inset bg-ice-deep p-6">
              <p>
                {getMessage(locale, "legalNotice.sections.contact.email")}
              </p>
              <p>
                {getMessage(locale, "legalNotice.sections.contact.phone")}
              </p>
            </div>
    </LegalPage>
  );
}
