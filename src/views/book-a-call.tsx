import type { Metadata } from "next";
import { PageHero } from "@/components/site/page-hero";
import { Sheet } from "@/components/site/section";
import { ROUTES, SITE } from "@/config/site";
import { OFFER_IDS, OFFERS, type OfferId } from "@/content/pricing";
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

/** Paramètres de l'adresse, tels que Next les donne à la page. */
export type BookACallQuery = Record<string, string | string[] | undefined>;

const NO_SCRIPT = "sans-javascript";
const CTA_PATTERN = /^[a-z0-9][a-z0-9-]*$/i;

/**
 * Offre et origine posées par un bouton suivi sans JavaScript
 * (`?offre=…&origine=…`), validées ici puis encore par la route. L'origine
 * garde le suffixe `-sans-javascript` et reste sous la longueur permise.
 */
function readNoScriptOrigin(query: BookACallQuery): { offer?: OfferId; cta: string } {
  const first = (value: string | string[] | undefined) =>
    (Array.isArray(value) ? value[0] : value) ?? "";
  const offer = first(query.offre);
  const origin = first(query.origine);
  const room = LIMITS.cta - NO_SCRIPT.length - 1;

  return {
    offer: (OFFER_IDS as string[]).includes(offer) ? (offer as OfferId) : undefined,
    cta:
      CTA_PATTERN.test(origin) && origin.length <= LIMITS.cta
        ? `${origin.slice(0, room).replace(/-+$/, "")}-${NO_SCRIPT}`
        : NO_SCRIPT,
  };
}

/**
 * Formulaire de rappel pour un navigateur sans JavaScript : la prise de
 * rendez-vous a besoin de scripts, pas la demande. Il poste vers la même route
 * que le formulaire du site, qui répond alors par une page HTML.
 */
function NoScriptForm({
  locale,
  copy,
  query,
}: {
  locale: SiteLocale;
  copy: FormCopy;
  query: BookACallQuery;
}) {
  const t = (key: string) => getMessage(locale, `contactForm.${key}`);
  const { offer, cta } = readNoScriptOrigin(query);
  const { labels } = copy;
  const fields = [
    { name: "firstName", label: labels.firstName, type: "text", autoComplete: "given-name", required: true, max: LIMITS.name },
    { name: "lastName", label: labels.lastName, type: "text", autoComplete: "family-name", required: true, max: LIMITS.name },
    { name: "phone", label: labels.phone, type: "tel", autoComplete: "tel", required: true, max: 40, hint: t("noScriptPhoneHint") },
    { name: "email", label: `${labels.email} (${labels.optional})`, type: "email", autoComplete: "email", required: false, max: LIMITS.email },
  ];

  return (
    <noscript>
      <style>{"[data-needs-js],[data-lead-slots]{display:none}[data-lead-callback]{display:inline}"}</style>
      <form method="post" action="/api/site/leads" className="relative max-w-2xl space-y-6">
        <h2 className="text-title-sm">{t("noScriptTitle")}</h2>
        <input type="hidden" name="locale" value={locale} />
        {offer ? (
          <>
            <input type="hidden" name="offer" value={offer} />
            <p className="font-bold">
              {t("noScriptOffer").replace("{offer}", OFFERS[offer].label[locale])}
            </p>
          </>
        ) : null}
        <input type="hidden" name="cta" value={cta} />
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

export function BookACallView({
  locale,
  query = {},
}: {
  locale: SiteLocale;
  query?: BookACallQuery;
}) {
  const t = (key: string) => getMessage(locale, key);
  const copy = getFormCopy(locale);

  return (
    <>
      <PageHero
        locale={locale}
        title={t("booking.title")}
        lead={
          // Chapeau des créneaux ; si la page ne propose que le rappel (sans
          // JavaScript, ou CRM sans créneau), celui du rappel (`site.css`).
          <>
            <span data-lead-slots>{t("booking.lead")}</span>
            <span data-lead-callback className="hidden">
              {t("booking.leadCallback")}
            </span>
          </>
        }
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
          <NoScriptForm locale={locale} copy={copy} query={query} />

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
