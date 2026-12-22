import type { Metadata } from "next";
import Link from "next/link";
import { BookButton } from "@/components/site/book-button";
import { BookCall } from "@/components/site/book-call";
import { PageHero } from "@/components/site/page-hero";
import { Section } from "@/components/site/section";
import { ROUTES } from "@/config/site";
import { OFFERS, formatOfferPrice } from "@/content/pricing";
import { SERVICE_LIST } from "@/content/services";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { buildPageMetadata } from "@/lib/page-metadata";
import { getMessage } from "@/lib/site-messages";

export function offresMetadata(locale: SiteLocale): Metadata {
  return buildPageMetadata({
    title: getMessage(locale, "offers.metaTitle"),
    description: getMessage(locale, "offers.metaDescription"),
    path: ROUTES.offers,
    locale,
  });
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
                  {locale === "fr" ? " : " : ": "}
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

        <div className="mt-20 rounded-xl bg-electric p-7 sm:p-12 lg:mt-28">
          <h2 className="max-w-[18ch] text-title">{t("offers.pricingTitle")}</h2>
          <p className="mt-5 max-w-[52ch] text-lead">{t("offers.pricingText")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={href(ROUTES.pricing)} className="btn btn-primary">
              {t("offers.pricingLink")}
            </Link>
            <Link href={href(ROUTES.conditions)} className="btn btn-secondary">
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

        <p id="voir-aussi" className="mt-20 font-bold lg:mt-28">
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
              <Link href={href(path)} className="link inline-flex min-h-11 min-w-11 items-center text-sky">
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </Section>

      <BookCall locale={locale} />
    </>
  );
}
