import type { Metadata } from "next";
import { ROUTES } from "@/config/site";
import type { SiteLocale } from "@/i18n/locale";
import { getMessage, getRawMessage } from "@/lib/site-messages";
import { LegalPage, formatLegalUpdateDate } from "@/views/legal-shared";
import { buildPageMetadata } from "@/lib/page-metadata";

export function privacyMetadata(locale: SiteLocale): Metadata {
  return buildPageMetadata({
    title:
      locale === "fr"
        ? "Politique de confidentialité | Sitekept"
        : "Privacy policy | Sitekept",
    description:
      locale === "fr"
        ? "Comment Sitekept collecte, utilise et protège vos données personnelles conformément au RGPD, et comment exercer vos droits."
        : "How Sitekept collects, uses and protects your personal data in accordance with the GDPR, and how to exercise your rights.",
    path: "/privacy",
    locale,
  });
}

export function PrivacyView({ locale }: { locale: SiteLocale }) {
  return (
    <LegalPage
      locale={locale}
      title={getMessage(locale, "privacy.title")}
      path={ROUTES.privacy}
      updated={getMessage(locale, "privacy.lastUpdate", {
        date: formatLegalUpdateDate(locale),
      })}
    >
            <h2>
              1. {getMessage(locale, "privacy.sections.introduction.title")}
            </h2>
            <p>
              {getMessage(locale, "privacy.sections.introduction.content")}
            </p>

            <h2>
              2. {getMessage(locale, "privacy.sections.dataCollected.title")}
            </h2>
            <p>
              {getMessage(locale, "privacy.sections.dataCollected.content")}
            </p>
            <ul>
              {(getRawMessage(
                locale,
                "privacy.sections.dataCollected.items"
              ) as string[]).map(
                (item, index) => (
                  <li key={index}>{item}</li>
                )
              )}
            </ul>

            <h2>
              3.{" "}
              {getMessage(locale, "privacy.sections.purposeOfProcessing.title")}
            </h2>
            <p>
              {getMessage(locale, "privacy.sections.purposeOfProcessing.content")}
            </p>
            <ul>
              {(getRawMessage(
                locale,
                "privacy.sections.purposeOfProcessing.items"
              ) as string[]).map(
                (item, index) => (
                  <li key={index}>{item}</li>
                )
              )}
            </ul>

            <h2>
              4. {getMessage(locale, "privacy.sections.legalBasis.title")}
            </h2>
            <p>
              {getMessage(locale, "privacy.sections.legalBasis.content")}
            </p>
            <ul>
              {(getRawMessage(
                locale,
                "privacy.sections.legalBasis.items"
              ) as string[]).map(
                (item, index) => (
                  <li key={index}>{item}</li>
                )
              )}
            </ul>

            <h2>
              5. {getMessage(locale, "privacy.sections.dataSharing.title")}
            </h2>
            <p>
              {getMessage(locale, "privacy.sections.dataSharing.content")}
            </p>
            <ul>
              {(getRawMessage(
                locale,
                "privacy.sections.dataSharing.items"
              ) as string[]).map(
                (item, index) => (
                  <li key={index}>{item}</li>
                )
              )}
            </ul>

            <h2>
              6. {getMessage(locale, "privacy.sections.dataRetention.title")}
            </h2>
            <p>
              {getMessage(locale, "privacy.sections.dataRetention.content")}
            </p>

            <h2>
              7. {getMessage(locale, "privacy.sections.dataSecurity.title")}
            </h2>
            <p>
              {getMessage(locale, "privacy.sections.dataSecurity.content")}
            </p>

            <h2>
              8. {getMessage(locale, "privacy.sections.yourRights.title")}
            </h2>
            <p>
              {getMessage(locale, "privacy.sections.yourRights.content")}
            </p>
            <ul>
              {(getRawMessage(
                locale,
                "privacy.sections.yourRights.items"
              ) as string[]).map(
                (item, index) => (
                  <li key={index}>{item}</li>
                )
              )}
            </ul>

            <h2>
              9. {getMessage(locale, "privacy.sections.cookies.title")}
            </h2>
            <p>
              {getMessage(locale, "privacy.sections.cookies.content")}
            </p>

            <h2>
              10.{" "}
              {getMessage(locale, "privacy.sections.internationalTransfers.title")}
            </h2>
            <p>
              {getMessage(
                locale,
                "privacy.sections.internationalTransfers.content"
              )}
            </p>

            <h2>
              11. {getMessage(locale, "privacy.sections.modifications.title")}
            </h2>
            <p>
              {getMessage(locale, "privacy.sections.modifications.content")}
            </p>

            <h2>
              12. {getMessage(locale, "privacy.sections.contact.title")}
            </h2>
            <p>
              {getMessage(locale, "privacy.sections.contact.content")}
            </p>
            <div className="space-y-2 rounded-inset bg-ice-deep p-6">
              <p>
                {getMessage(locale, "privacy.sections.contact.email")}
              </p>
              <p>
                {getMessage(locale, "privacy.sections.contact.phone")}
              </p>
              <p>
                {getMessage(locale, "privacy.sections.complaints.content")}
              </p>
            </div>
    </LegalPage>
  );
}
