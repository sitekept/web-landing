import type { Metadata } from "next";
import Link from "next/link";
import { BookButton } from "@/components/site/book-button";
import { BookCall } from "@/components/site/book-call";
import { PageHero } from "@/components/site/page-hero";
import { Section, Sheet } from "@/components/site/section";
import { VIGNETTE_BACKGROUNDS, VIGNETTES } from "@/components/site/vignettes";
import { ROUTES } from "@/config/site";
import { getMetierPage, metierPages } from "@/content/metier-pages";
import { OFFERS, formatOfferPrice } from "@/content/pricing";
import { SERVICE_LIST } from "@/content/services";
import { getLocalizedText, type SiteLocale } from "@/i18n/locale";
import { getOffres, type Offre } from "@/lib/content/offres";
import { linkLocalizer } from "@/lib/localized-routes";
import { buildPageMetadata } from "@/lib/page-metadata";
import { getMessage } from "@/lib/site-messages";
import { cn } from "@/lib/utils";

export function offresMetadata(locale: SiteLocale): Metadata {
  return buildPageMetadata({
    title: getMessage(locale, "offers.metaTitle"),
    description: getMessage(locale, "offers.metaDescription"),
    path: ROUTES.offers,
    locale,
  });
}

/**
 * Une offre par métier (`content/offres/`) : son texte et son dessin. Le prix
 * affiché est celui du site internet dans `pricing.ts`, pas celui du fichier.
 */
function OffreCard({ offre, locale }: { offre: Offre; locale: SiteLocale }) {
  const t = (key: string) => getMessage(locale, key);
  const text = (value: { fr: string; en: string }) => getLocalizedText(value, locale);
  const Vignette = offre.illustration && VIGNETTES[offre.illustration];

  return (
    <li className="relative overflow-hidden rounded-panel bg-ice text-ink lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div className="flex flex-col items-start p-7 sm:p-10">
        <h3 className="text-title">{text(offre.nom)}</h3>
        <p className="mt-4 max-w-[44ch] text-ink-soft">{text(offre.accroche)}</p>
        <p className="mt-6 text-title-sm font-extrabold first-letter:uppercase">
          {formatOfferPrice("site", locale)}
        </p>
        <Link
          href={linkLocalizer(locale)(`${ROUTES.offers}/${offre.slug.fr}`)}
          className="btn btn-night mt-8 after:absolute after:inset-0 after:rounded-panel"
        >
          {t("offers.see")}
        </Link>
      </div>
      {offre.illustration && Vignette ? (
        <div
          className={cn(
            "mx-7 mb-7 flex items-center rounded-inset p-7 sm:mx-10 sm:mb-10 sm:p-10 lg:ml-0 lg:mt-10",
            VIGNETTE_BACKGROUNDS[offre.illustration]
          )}
        >
          <div className="mx-auto w-full max-w-[24rem]">
            <Vignette />
          </div>
        </div>
      ) : null}
    </li>
  );
}

export function OffresView({ locale }: { locale: SiteLocale }) {
  const href = linkLocalizer(locale);
  const t = (key: string) => getMessage(locale, key);

  return (
    <>
      <PageHero
        locale={locale}
        title={t("offers.title")}
        lead={t("offers.lead")}
        crumbs={[{ name: t("navigation.offers"), path: ROUTES.offers }]}
      />

      <Section id="services" className="pt-0 sm:pt-0" aria-labelledby="services-titre">
        <h2 id="services-titre" className="text-title">
          {t("offers.readyTitle")}
        </h2>
        <ul className="mt-8 border-t-2 border-night-line">
          {SERVICE_LIST.map((service) => (
            <li
              key={service.id}
              className="group relative grid gap-x-10 gap-y-3 border-b-2 border-night-line py-8 hover:bg-night-raised sm:px-4 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)_auto] lg:items-center lg:py-10"
            >
              <h3 className="text-title-sm sm:text-[2.25rem]">
                <Link
                  href={href(service.path)}
                  className="after:absolute after:inset-0"
                >
                  {service.label[locale]}
                </Link>
              </h3>
              <div>
                <p className="max-w-[44ch] text-mist">{service.description[locale]}</p>
                <p className="mt-2 font-bold">
                  {OFFERS[service.mainOffer].label[locale]}
                  {locale === "fr" ? " : " : ": "}
                  {formatOfferPrice(service.mainOffer, locale)}
                </p>
              </div>
              <span
                className="link inline-flex min-h-11 items-center text-sky group-hover:text-white"
                aria-hidden="true"
              >
                {t("offers.seeService")} →
              </span>
            </li>
          ))}
        </ul>

        <h2 className="mt-20 text-title lg:mt-28">{t("offers.tradeOfferTitle")}</h2>
        <ul className="mt-8 grid gap-4 sm:gap-5">
          {getOffres().map((offre) => (
            <OffreCard key={offre.id} offre={offre} locale={locale} />
          ))}
        </ul>

        <div className="mt-20 rounded-panel bg-electric p-7 sm:p-12 lg:mt-28">
          <h2 className="max-w-[18ch] text-title">{t("offers.pricingTitle")}</h2>
          <p className="mt-5 max-w-[52ch] text-lead">{t("offers.pricingText")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={href(ROUTES.pricing)} className="btn btn-night">
              {t("offers.pricingLink")}
            </Link>
            <Link href={href(ROUTES.conditions)} className="btn btn-ice">
              {t("offers.conditionsLink")}
            </Link>
          </div>
        </div>

        <div className="mt-20 grid gap-6 lg:mt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] lg:gap-16">
          <h2 className="text-title">{t("offers.customTitle")}</h2>
          <div>
            <p className="max-w-[46ch] text-lead text-mist">{t("offers.customText")}</p>
            <BookButton locale={locale} className="mt-8" />
          </div>
        </div>
      </Section>

      <Sheet id="metiers">
        <div className="mx-auto max-w-(--container-sheet) px-5 py-section sm:px-8">
          <h2 className="text-title">{t("offers.tradesTitle")}</h2>
          <p className="mt-5 max-w-[54ch] text-lead text-ink-soft">{t("offers.tradesText")}</p>
          <ul className="mt-10 grid gap-x-12 md:grid-cols-2">
            {metierPages.map((page) => (
              <li key={page.slug} className="border-t-2 border-ice-line">
                <Link
                  href={href(`/${page.slug}`)}
                  className="block py-4 text-xl font-bold underline-offset-4 hover:text-electric hover:underline"
                >
                  {getMetierPage(page.slug, locale).h1}
                </Link>
              </li>
            ))}
          </ul>
          <p id="voir-aussi" className="mt-10 font-bold">
            {t("offers.more")}
          </p>
          <ul aria-labelledby="voir-aussi" className="mt-1 flex flex-wrap gap-x-6">
            {[
              [ROUTES.pricing, t("navigation.pricing")],
              [ROUTES.faq, t("navigation.faq")],
              [ROUTES.conditions, t("footer.conditions")],
              [ROUTES.visibility, t("navigation.visibility")],
            ].map(([path, label]) => (
              <li key={path}>
                <Link href={href(path)} className="link inline-flex min-h-11 items-center">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Sheet>
      <BookCall locale={locale} />
    </>
  );
}
