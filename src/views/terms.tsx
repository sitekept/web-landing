import type { Metadata } from "next";
import Link from "next/link";
import { ROUTES } from "@/config/site";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { getMessage, getRawMessage } from "@/lib/site-messages";
import { LegalPage, formatLegalUpdateDate } from "@/views/legal-shared";
import { buildPageMetadata } from "@/lib/page-metadata";

export function termsMetadata(locale: SiteLocale): Metadata {
  return buildPageMetadata({
    title:
      locale === "fr"
        ? "Conditions générales d'utilisation | Sitekept"
        : "Terms of use | Sitekept",
    description:
      locale === "fr"
        ? "Conditions d'utilisation des services Sitekept : prestations, tarifs, propriété intellectuelle, délais de livraison et garanties."
        : "Terms of use for the services offered by Sitekept: services, pricing, intellectual property, delivery times and warranties.",
    path: "/terms",
    locale,
  });
}

export function TermsView({ locale }: { locale: SiteLocale }) {
  return (
    <LegalPage
      locale={locale}
      title={getMessage(locale, "terms.title")}
      path={ROUTES.terms}
      updated={getMessage(locale, "terms.lastUpdate", {
        date: formatLegalUpdateDate(locale),
      })}
    >
            <h2>
              1. {getMessage(locale, "terms.sections.acceptance.title")}
            </h2>
            <p>
              {getMessage(locale, "terms.sections.acceptance.content")}
            </p>

            <h2>
              2. {getMessage(locale, "terms.sections.serviceDescription.title")}
            </h2>
            <p>
              {getMessage(locale, "terms.sections.serviceDescription.content")}
            </p>
            <ul>
              {(getRawMessage(
                locale,
                "terms.sections.serviceDescription.items"
              ) as string[]).map(
                (item, index) => (
                  <li key={index}>{item}</li>
                )
              )}
            </ul>

            <h2>
              3. {getMessage(locale, "terms.sections.clientObligations.title")}
            </h2>
            <p>
              {getMessage(locale, "terms.sections.clientObligations.content")}
            </p>
            <ul>
              {(getRawMessage(
                locale,
                "terms.sections.clientObligations.items"
              ) as string[]).map(
                (item, index) => (
                  <li key={index}>{item}</li>
                )
              )}
            </ul>

            <h2>
              4. {getMessage(locale, "terms.sections.intellectualProperty.title")}
            </h2>
            <p>
              {getMessage(locale, "terms.sections.intellectualProperty.content")}
            </p>

            <h2>
              5. {getMessage(locale, "terms.sections.pricing.title")}
            </h2>
            <p>
              {getMessage(locale, "terms.sections.pricing.content")}
            </p>
            <ul>
              {(getRawMessage(
                locale,
                "terms.sections.pricing.items"
              ) as string[]).map(
                (item, index) => (
                  <li key={index}>{item}</li>
                )
              )}
            </ul>
            <p>
              {getMessage(locale, "terms.sections.pricing.conditionsNote.before")}
              <Link href={linkLocalizer(locale)(ROUTES.conditions)}>
                {getMessage(locale, "terms.sections.pricing.conditionsNote.link")}
              </Link>
              {getMessage(locale, "terms.sections.pricing.conditionsNote.after")}
            </p>

            <h2>
              6. {getMessage(locale, "terms.sections.deliveryTimes.title")}
            </h2>
            <p>
              {getMessage(locale, "terms.sections.deliveryTimes.content")}
            </p>

            <h2>
              7. {getMessage(locale, "terms.sections.warranties.title")}
            </h2>
            <p>
              {getMessage(locale, "terms.sections.warranties.content")}
            </p>

            <h2>
              8. {getMessage(locale, "terms.sections.liability.title")}
            </h2>
            <p>
              {getMessage(locale, "terms.sections.liability.content")}
            </p>

            <h2>
              9. {getMessage(locale, "terms.sections.termination.title")}
            </h2>
            <p>
              {getMessage(locale, "terms.sections.termination.content")}
            </p>

            <h2>
              10. {getMessage(locale, "terms.sections.applicableLaw.title")}
            </h2>
            <p>
              {getMessage(locale, "terms.sections.applicableLaw.content")}
            </p>

            <h2>
              11. {getMessage(locale, "terms.sections.modifications.title")}
            </h2>
            <p>
              {getMessage(locale, "terms.sections.modifications.content")}
            </p>

            <h2>
              12. {getMessage(locale, "terms.sections.contact.title")}
            </h2>
            <p>
              {getMessage(locale, "terms.sections.contact.content")}
            </p>
            <div className="space-y-2 rounded-inset bg-ice-deep p-6">
              <p>
                {getMessage(locale, "terms.sections.contact.email")}
              </p>
              <p>
                {getMessage(locale, "terms.sections.contact.phone")}
              </p>
            </div>
    </LegalPage>
  );
}
