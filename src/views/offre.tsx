import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookCall } from "@/components/site/book-call";
import { Faq } from "@/components/site/faq";
import { PageHero } from "@/components/site/page-hero";
import { Section, Sheet } from "@/components/site/section";
import { ToComplete } from "@/components/site/to-complete";
import { VIGNETTE_BACKGROUNDS, VIGNETTES } from "@/components/site/vignettes";
import { ServiceJsonLd } from "@/components/structured-data";
import { ROUTES } from "@/config/site";
import {
  DELIVERY_BUSINESS_DAYS,
  DEPOSIT_RATE,
  OFFERS,
  formatOfferPrice,
  formatPercent,
} from "@/content/pricing";
import { getService } from "@/content/services";
import { LeadButton } from "@/features/lead";
import { getLocalizedText, type SiteLocale } from "@/i18n/locale";
import { getArticleByKey } from "@/lib/content/blog";
import { getOffre, getOffres, type Offre } from "@/lib/content/offres";
import { linkLocalizer } from "@/lib/localized-routes";
import { buildPageMetadata } from "@/lib/page-metadata";
import { getMessage } from "@/lib/site-messages";
import { cn } from "@/lib/utils";
import { notFoundMetadata } from "@/views/not-found";

/** Délai de l'offre en jours ouvrés, ou `undefined` s'il n'est pas fixé. */
function deliveryDays(offre: Offre): number | undefined {
  return (DELIVERY_BUSINESS_DAYS as Partial<Record<string, number>>)[offre.offre];
}

function formatDelay(days: number, locale: SiteLocale): string {
  return locale === "fr" ? `${days}\u00a0jours ouvrés` : `${days} business days`;
}

/**
 * Textes du fichier avec les valeurs de `pricing.ts` : `{prix}`, `{delai}` et
 * `{acompte}`. Aucun montant ni délai n'est écrit dans `content/offres/`.
 */
function fillPricing(value: string, offre: Offre, locale: SiteLocale): string {
  const days = deliveryDays(offre);
  return value
    .replaceAll("{prix}", formatOfferPrice(offre.offre, locale))
    .replaceAll("{delai}", days === undefined ? "" : formatDelay(days, locale))
    .replaceAll("{acompte}", formatPercent(DEPOSIT_RATE, locale));
}

/** Phrase de fin de la description : prix et délai de l'offre. */
function offerSentence(offre: Offre, locale: SiteLocale): string {
  const days = deliveryDays(offre);
  const price = formatOfferPrice(offre.offre, locale);
  if (locale === "fr") {
    return days === undefined
      ? `Site ${price}.`
      : `Site livré en ${formatDelay(days, locale)}, ${price}.`;
  }
  return days === undefined
    ? `Website ${price}.`
    : `Website delivered in ${formatDelay(days, locale)}, ${price}.`;
}

const SERVICE_LINE = {
  fr: (service: ReactNode, pricing: ReactNode) => (
    <>
      Tout ce que comprend l&apos;offre est détaillé sur la page {service}, et
      tous nos prix sont sur la page {pricing}.
    </>
  ),
  en: (service: ReactNode, pricing: ReactNode) => (
    <>
      Everything the offer includes is on our {service} page, and all our
      prices are on the {pricing} page.
    </>
  ),
} satisfies Record<SiteLocale, (service: ReactNode, pricing: ReactNode) => ReactNode>;

const SERVICE_ANCHOR = {
  fr: "création de site internet",
  en: "website design",
} satisfies Record<SiteLocale, string>;

export function getOffreStaticParams(locale: SiteLocale) {
  return getOffres().map((offre) => ({ slug: offre.slug[locale] }));
}

export function offreMetadata(locale: SiteLocale, slug: string): Metadata {
  const offre = getOffre(slug, locale);
  if (!offre) return notFoundMetadata(locale);

  return {
    ...buildPageMetadata({
      title: getLocalizedText(offre.seoTitre, locale),
      description: `${getLocalizedText(offre.seoDescription, locale)} ${offerSentence(offre, locale)}`,
      path: `${ROUTES.offers}/${offre.slug.fr}`,
      locale,
    }),
    // Page accessible seulement par son lien direct : hors des moteurs, du
    // sitemap, de llms.txt et sans lien depuis le site. robots.txt ne la bloque
    // pas, sinon le `noindex` ne serait jamais lu.
    robots: { index: false, follow: true },
  };
}

export function OffreView({ locale, slug }: { locale: SiteLocale; slug: string }) {
  const offre = getOffre(slug, locale);
  if (!offre) notFound();

  const Vignette = offre.illustration && VIGNETTES[offre.illustration];
  const href = linkLocalizer(locale);
  const t = (key: string) => getMessage(locale, key);
  const text = (value: { fr: string; en: string }) =>
    fillPricing(getLocalizedText(value, locale), offre, locale);
  const offer = OFFERS[offre.offre];
  const service = getService(offer.service);
  const days = deliveryDays(offre);
  const articles = offre.articlesLies
    .map((key) => getArticleByKey(key, locale))
    .filter((item) => item !== undefined);

  return (
    <>
      <ServiceJsonLd
        path={href(`${ROUTES.offers}/${offre.slug.fr}`)}
        name={text(offre.titre)}
        serviceType={text(offre.nom)}
        description={text(offre.accroche)}
        offers={
          offer.amountCents === null
            ? []
            : [{ amount: offer.amountCents / 100, currency: "EUR", minimum: offer.fromPrice }]
        }
      />
      <PageHero
        locale={locale}
        title={text(offre.titre)}
        lead={text(offre.accroche)}
        crumbs={[
          { name: t("navigation.offers"), path: ROUTES.offers },
          { name: text(offre.nom), path: `${ROUTES.offers}/${offre.slug.fr}` },
        ]}
      >
        <div className="flex flex-wrap gap-3">
          <LeadButton
            locale={locale}
            cta={`offre-${offre.id}-haut`}
            offerId={offre.offre}
            label={t("navigation.book")}
            large
          />
          {/* Lien simple : la démo a son propre layout racine. */}
          {offre.demo && locale === "fr" ? (
            <a href={offre.demo.lien} className="btn btn-secondary btn-lg">
              {offre.demo.bouton}
            </a>
          ) : null}
        </div>
      </PageHero>

      <Section id="prix" className="pt-0 sm:pt-0">
        <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
          <div className="reveal rounded-xl bg-electric p-7 sm:p-10">
            <h2 className="text-lead font-bold tracking-normal">{t("offers.price")}</h2>
            <p className="mt-2 text-title font-extrabold tracking-tight first-letter:uppercase">
              {offre.prix ? formatOfferPrice(offre.offre, locale) : t("offers.onQuote")}
            </p>
            <p className="mt-5 max-w-[46ch]">
              {offre.prix ? text(offre.prix.detail) : t("offers.onQuoteText")}
            </p>
          </div>
          {offre.delai && days !== undefined ? (
            <div className="reveal rounded-xl bg-night-high p-7 sm:p-10">
              <h2 className="text-lead font-bold tracking-normal">{t("offers.delay")}</h2>
              <p className="mt-2 text-title font-extrabold tracking-tight first-letter:uppercase">
                {t("offers.deliveredIn")} {formatDelay(days, locale)}
              </p>
              <p className="mt-5 max-w-[46ch]">{text(offre.delai.detail)}</p>
            </div>
          ) : null}
          {(!offre.delai || days === undefined) && offre.illustration && Vignette ? (
            <div
              className={cn(
                "reveal rounded-xl p-7 sm:p-10",
                VIGNETTE_BACKGROUNDS[offre.illustration]
              )}
            >
              <div className="mx-auto max-w-[24rem]">
                <Vignette />
              </div>
            </div>
          ) : null}
        </div>
      </Section>

      <Sheet id="contenu">
        <div className="mx-auto max-w-(--container-sheet) px-5 py-section sm:px-8">
          <p className="max-w-[58ch] text-lead font-medium">{text(offre.introduction)}</p>

          <div className="mt-20 grid gap-x-16 gap-y-8 lg:mt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <h2 className="max-w-[16ch] text-title">{text(offre.situations.titre)}</h2>
            <ul>
              {offre.situations.elements.map((item) => (
                <li key={item.fr} className="border-t-2 border-night-line py-6">
                  {text(item)}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-20 grid gap-x-16 gap-y-8 lg:mt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <h2 className="max-w-[14ch] text-title">{text(offre.fonctionnalites.titre)}</h2>
            <dl>
              {offre.fonctionnalites.elements.map((item) => (
                <div key={item.titre.fr} className="border-t-2 border-night-line py-7">
                  <dt>
                    <h3 className="text-title-sm">{text(item.titre)}</h3>
                  </dt>
                  <dd className="mt-3 max-w-[60ch] text-mist">{text(item.texte)}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-20 rounded-xl bg-night-high p-7 sm:p-12 lg:mt-28">
            <h2 className="max-w-[20ch] text-title">{text(offre.preparation.titre)}</h2>
            <ul className="mt-8 grid gap-x-12 gap-y-3 md:grid-cols-2">
              {offre.preparation.elements.map((item) => (
                <li key={item.fr} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-[0.55em] size-2.5 shrink-0 rounded-full bg-sky"
                  />
                  {text(item)}
                </li>
              ))}
            </ul>
            {offre.horsTarif ? (
              <>
                <h3 className="mt-10 text-title-sm">{t("offers.notIncluded")}</h3>
                <p className="mt-3 max-w-[62ch] text-mist">
                  {text(offre.horsTarif)}
                </p>
              </>
            ) : null}
            <p className="mt-6 max-w-[62ch] text-mist">
              {SERVICE_LINE[locale](
                <Link href={href(service.path)} className="link">
                  {SERVICE_ANCHOR[locale]}
                </Link>,
                <Link href={href(ROUTES.pricing)} className="link">
                  {t("navigation.pricing")}
                </Link>
              )}
            </p>
          </div>
        </div>
      </Sheet>

      <Sheet id="questions">
        <div className="mx-auto max-w-(--container-sheet) px-5 py-section sm:px-8">
          <Faq
            title={t("offers.faq")}
            items={offre.faq.map((item) => ({
              question: text(item.question),
              answer: text(item.reponse),
            }))}
          />
          <div className="mt-24 grid gap-x-16 gap-y-14 empty:hidden md:grid-cols-2">
            {articles.length > 0 ? (
              <div>
                <h2 className="text-title-sm">{t("offers.relatedArticles")}</h2>
                <ul className="mt-5 space-y-3">
                  {articles.map((article) => (
                    <li key={article.slug}>
                      <Link href={href(`${ROUTES.blog}/${article.key}`)} className="link">
                        {article.titre}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {/* Aucun nom de client ici : un renvoi vers la page Réalisations. */}
            <div>
              <h2 className="text-title-sm">{t("offers.relatedWork")}</h2>
              <p className="mt-5">{t("offers.relatedWorkText")}</p>
              <Link
                href={href(ROUTES.work)}
                className="link mt-2 inline-flex min-h-11 items-center"
              >
                {t("offers.relatedWorkLink")}
              </Link>
            </div>
          </div>
          <div className="mt-16">
            <ToComplete items={offre.aCompleter} />
          </div>
        </div>
      </Sheet>
      <BookCall locale={locale} />
    </>
  );
}
