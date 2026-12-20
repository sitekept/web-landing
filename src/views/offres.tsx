import type { Metadata } from "next";
import Link from "next/link";
import { BookButton } from "@/components/site/book-button";
import { BookCall } from "@/components/site/book-call";
import { Faq } from "@/components/site/faq";
import { FramedCapture } from "@/components/site/framed-capture";
import { PageHero } from "@/components/site/page-hero";
import { Section, Sheet } from "@/components/site/section";
import { ROUTES } from "@/config/site";
import { getMetierPage, metierPages } from "@/content/metier-pages";
import { faqItems } from "@/content/site-content";
import { getLocalizedText, type SiteLocale } from "@/i18n/locale";
import { getOffres } from "@/lib/content/offres";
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
  const text = (value: { fr: string; en: string }) => getLocalizedText(value, locale);

  return (
    <>
      <PageHero
        locale={locale}
        title={t("offers.title")}
        lead={t("offers.lead")}
        crumbs={[{ name: t("navigation.offers"), path: ROUTES.offers }]}
      />

      <Section id="offres" className="pt-0 sm:pt-0" aria-labelledby="offres-titre">
        <h2 id="offres-titre" className="text-title">
          {t("offers.readyTitle")}
        </h2>
        <ul className="mt-8 grid gap-4 sm:gap-5">
          {getOffres().map((offre) => (
            <li
              key={offre.id}
              className="relative overflow-hidden rounded-panel bg-ice text-ink lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]"
            >
              <div className="flex flex-col items-start p-7 sm:p-10">
                <h3 className="text-title">{text(offre.nom)}</h3>
                <p className="mt-4 max-w-[44ch] text-ink-soft">{text(offre.accroche)}</p>
                <p className="mt-6 text-title-sm font-extrabold first-letter:uppercase">
                  {[offre.prix, offre.delai]
                    .filter((item) => item !== null)
                    .map((item) => text(item.affichage))
                    .join(", ")}
                </p>
                <Link
                  href={href(`${ROUTES.offers}/${offre.slug.fr}`)}
                  className="btn btn-night mt-8 after:absolute after:inset-0 after:rounded-panel"
                >
                  {t("offers.see")}
                </Link>
              </div>
              {offre.demo ? (
                <div className="pl-7 sm:pl-10 lg:pt-12">
                  <FramedCapture
                    capture={offre.demo.capture}
                    locale={locale}
                    sizes="(min-width: 1024px) 660px, 92vw"
                    className="rounded-b-none rounded-r-none lg:h-full"
                  />
                </div>
              ) : null}
            </li>
          ))}
        </ul>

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
          <p className="mt-10">
            {t("offers.more")}{" "}
            {[
              [ROUTES.pricing, t("navigation.pricing")],
              [ROUTES.templates, t("navigation.templates")],
              [ROUTES.visibility, t("navigation.visibility")],
            ].map(([path, label], index) => (
              <span key={path}>
                {index > 0 ? ", " : null}
                <Link href={href(path)} className="link">
                  {label}
                </Link>
              </span>
            ))}
          </p>

          <div className="mt-24 lg:mt-32">
            <Faq
              title={t("offers.faqTitle")}
              items={faqItems.map((item) => ({
                question: text(item.question),
                answer: text(item.answer),
              }))}
            />
          </div>
        </div>
      </Sheet>
      <BookCall locale={locale} />
    </>
  );
}
