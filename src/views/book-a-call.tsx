import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { Sheet } from "@/components/site/section";
import { ToComplete } from "@/components/site/to-complete";
import { BOOKING_URL, ROUTES, SITE } from "@/config/site";
import { ContactForm } from "@/features/contact-form";
import type { SiteLocale } from "@/i18n/locale";
import { buildPageMetadata } from "@/lib/page-metadata";
import { getMessage, getRawMessage } from "@/lib/site-messages";

const FORM_KEYS = [
  "name",
  "namePlaceholder",
  "email",
  "emailPlaceholder",
  "phone",
  "phoneInvalid",
  "project",
  "projectPlaceholder",
  "required",
  "submitting",
  "submit",
  "successMessage",
  "errorMessage",
] as const;

export function bookACallMetadata(locale: SiteLocale): Metadata {
  return buildPageMetadata({
    title: getMessage(locale, "booking.metaTitle"),
    description: getMessage(locale, "booking.metaDescription"),
    path: ROUTES.book,
    locale,
  });
}

export function BookACallView({ locale }: { locale: SiteLocale }) {
  const t = (key: string) => getMessage(locale, key);
  const messages = Object.fromEntries(
    FORM_KEYS.map((key) => [key, t(`contactForm.${key}`)])
  ) as Record<(typeof FORM_KEYS)[number], string>;

  return (
    <>
      <PageHero
        locale={locale}
        title={t("booking.title")}
        lead={t("booking.lead")}
        crumbs={[{ name: t("booking.title"), path: ROUTES.book }]}
      >
        {BOOKING_URL ? (
          <a href={BOOKING_URL} target="_blank" rel="noopener" className="btn btn-lg btn-gold">
            {t("contact.slot")}
          </a>
        ) : null}
      </PageHero>

      <Sheet id="formulaire">
        <div className="mx-auto grid max-w-(--container-sheet) gap-x-20 gap-y-14 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <section aria-labelledby="formulaire-titre">
            <h2 id="formulaire-titre" className="text-title">
              {t("contact.formTitle")}
            </h2>
            <div className="mt-8">
              <ContactForm locale={locale} messages={messages} />
            </div>
          </section>

          <div className="space-y-14">
            <section>
              <h2 className="text-title-sm">{t("contact.nextTitle")}</h2>
              <ol className="mt-5 space-y-5">
                {(getRawMessage(locale, "contact.next") as string[]).map((step, index) => (
                  <li key={step} className="flex gap-4">
                    <span
                      aria-hidden="true"
                      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-electric font-extrabold text-white"
                    >
                      {index + 1}
                    </span>
                    <span className="pt-1">{step}</span>
                  </li>
                ))}
              </ol>
            </section>
            <section>
              <h2 className="text-title-sm">{t("contact.directTitle")}</h2>
              <p className="mt-4">
                <a href={`mailto:${SITE.email}`} className="link inline-block py-1">
                  {SITE.email}
                </a>
                <br />
                <a href={`tel:${SITE.phone.e164}`} className="link inline-block py-1">
                  {SITE.phone.display}
                </a>
              </p>
            </section>
            {BOOKING_URL ? null : (
              <ToComplete
                items={[
                  "Lien de l'agenda en ligne (Cal.com, Calendly…) dans NEXT_PUBLIC_BOOKING_URL : le bouton « Choisir un créneau » apparaîtra tout seul.",
                ]}
              />
            )}
          </div>
        </div>
      </Sheet>
    </>
  );
}
