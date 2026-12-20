import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { Sheet } from "@/components/site/section";
import { ROUTES, SITE } from "@/config/site";
import { BookingPanel, getBookingCopy } from "@/features/booking";
import { getFormCopy } from "@/features/contact-form/form-copy";
import { HONEYPOT_FIELD, LIMITS } from "@/features/contact-form/limits";
import { FIELD_CLASS, LABEL_CLASS } from "@/features/contact-form/styles";
import type { FormCopy } from "@/features/contact-form/types";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { buildPageMetadata } from "@/lib/page-metadata";
import { getMessage, getRawMessage } from "@/lib/site-messages";

export function bookACallMetadata(locale: SiteLocale): Metadata {
  return buildPageMetadata({
    title: getMessage(locale, "booking.metaTitle"),
    description: getMessage(locale, "booking.metaDescription"),
    path: ROUTES.book,
    locale,
  });
}

/**
 * Formulaire de rappel pour un navigateur sans JavaScript : la prise de
 * rendez-vous a besoin de scripts, pas la demande. Il poste vers la même route
 * que le formulaire du site, qui répond alors par une page HTML.
 */
function NoScriptForm({ locale, copy }: { locale: SiteLocale; copy: FormCopy }) {
  const t = (key: string) => getMessage(locale, `contactForm.${key}`);
  const { labels } = copy;
  const fields = [
    { name: "firstName", label: labels.firstName, type: "text", autoComplete: "given-name", required: true, max: LIMITS.name },
    { name: "lastName", label: labels.lastName, type: "text", autoComplete: "family-name", required: true, max: LIMITS.name },
    { name: "phone", label: labels.phone, type: "tel", autoComplete: "tel", required: true, max: 40, hint: t("noScriptPhoneHint") },
    { name: "email", label: `${labels.email} (${labels.optional})`, type: "email", autoComplete: "email", required: false, max: LIMITS.email },
  ];

  return (
    <noscript>
      <style>{"[data-needs-js]{display:none}"}</style>
      <form method="post" action="/api/site/leads" className="relative max-w-2xl space-y-6">
        <h2 className="text-title-sm">{t("noScriptTitle")}</h2>
        <input type="hidden" name="locale" value={locale} />
        <input type="hidden" name="cta" value="sans-javascript" />
        <input type="hidden" name="page" value={linkLocalizer(locale)(ROUTES.book)} />
        <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
          <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" />
        </div>
        {fields.map((field) => (
          <div key={field.name}>
            <label htmlFor={`ns-${field.name}`} className={LABEL_CLASS}>
              {field.label}
            </label>
            {field.hint ? (
              <p id={`ns-${field.name}-hint`} className="mt-1 text-base text-ink-soft">
                {field.hint}
              </p>
            ) : null}
            <input
              id={`ns-${field.name}`}
              name={field.name}
              type={field.type}
              autoComplete={field.autoComplete}
              required={field.required}
              maxLength={field.max}
              aria-describedby={field.hint ? `ns-${field.name}-hint` : undefined}
              className={`${FIELD_CLASS} mt-2`}
            />
          </div>
        ))}
        <div>
          <label htmlFor="ns-message" className={LABEL_CLASS}>
            {labels.message} ({labels.optional})
          </label>
          <textarea
            id="ns-message"
            name="message"
            rows={4}
            maxLength={LIMITS.message}
            placeholder={labels.messagePlaceholder}
            className={`${FIELD_CLASS} mt-2`}
          />
        </div>
        <button type="submit" className="btn btn-lg btn-night w-full sm:w-auto">
          {copy.lead.submit}
        </button>
      </form>
    </noscript>
  );
}

export function BookACallView({ locale }: { locale: SiteLocale }) {
  const t = (key: string) => getMessage(locale, key);
  const copy = getFormCopy(locale);

  return (
    <>
      <PageHero
        locale={locale}
        title={t("booking.title")}
        lead={t("booking.lead")}
        crumbs={[{ name: t("booking.title"), path: ROUTES.book }]}
      />

      <Sheet id="reservation">
        {/* `data-no-whatsapp` : pas de bouton WhatsApp flottant sur le formulaire (`site.css`). */}
        <div
          data-no-whatsapp
          className="mx-auto max-w-(--container-sheet) px-5 py-16 sm:px-8 sm:py-24"
        >
          <div data-needs-js>
            <BookingPanel copy={copy} booking={getBookingCopy(locale)} />
          </div>
          <NoScriptForm locale={locale} copy={copy} />

          <div className="mt-20 grid gap-x-20 gap-y-12 border-t-2 border-ice-line pt-14 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
            <section>
              <h2 className="text-title-sm">{t("contact.nextTitle")}</h2>
              <ol className="mt-6 space-y-5">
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
                <a href={`mailto:${SITE.email}`} className="link inline-block py-2">
                  {SITE.email}
                </a>
                <br />
                <a href={`tel:${SITE.phone.e164}`} className="link inline-block py-2">
                  {SITE.phone.display}
                </a>
              </p>
            </section>
          </div>
        </div>
      </Sheet>
    </>
  );
}
