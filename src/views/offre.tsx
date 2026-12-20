import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookButton } from "@/components/site/book-button";
import { BookCall } from "@/components/site/book-call";
import { Faq } from "@/components/site/faq";
import { FramedCapture } from "@/components/site/framed-capture";
import { PageHero } from "@/components/site/page-hero";
import { Section, Sheet } from "@/components/site/section";
import { ToComplete } from "@/components/site/to-complete";
import { VIGNETTE_BACKGROUNDS, VIGNETTES } from "@/components/site/vignettes";
import { ServiceJsonLd } from "@/components/structured-data";
import { ROUTES } from "@/config/site";
import { getLocalizedText, type SiteLocale } from "@/i18n/locale";
import { getArticleByKey } from "@/lib/content/blog";
import { getOffre, getOffres } from "@/lib/content/offres";
import { getRealisation } from "@/lib/content/realisations";
import { linkLocalizer } from "@/lib/localized-routes";
import { buildPageMetadata } from "@/lib/page-metadata";
import { getMessage } from "@/lib/site-messages";
import { cn } from "@/lib/utils";

export function getOffreStaticParams(locale: SiteLocale) {
  return getOffres().map((offre) => ({ slug: offre.slug[locale] }));
}

export function offreMetadata(locale: SiteLocale, slug: string): Metadata {
  const offre = getOffre(slug, locale);
  if (!offre) return {};

  return buildPageMetadata({
    title: getLocalizedText(offre.seoTitre, locale),
    description: getLocalizedText(offre.seoDescription, locale),
    path: `${ROUTES.offers}/${offre.slug.fr}`,
    locale,
  });
}

export function OffreView({ locale, slug }: { locale: SiteLocale; slug: string }) {
  const offre = getOffre(slug, locale);
  if (!offre) notFound();

  const Vignette = offre.illustration && VIGNETTES[offre.illustration];
  const href = linkLocalizer(locale);
  const t = (key: string) => getMessage(locale, key);
  const text = (value: { fr: string; en: string }) => getLocalizedText(value, locale);
  const realisations = offre.realisationsLiees
    .map(getRealisation)
    .filter((item) => item !== undefined);
  const articles = offre.articlesLies
    .map((key) => getArticleByKey(key, locale))
    .filter((item) => item !== undefined);

  return (
    <>
      <ServiceJsonLd offre={offre} locale={locale} />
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
          <BookButton locale={locale} large />
          {offre.demo ? (
            <Link href={href(offre.demo.chemin)} className="btn btn-lg btn-quiet">
              {t("offers.demo")}
            </Link>
          ) : null}
        </div>
      </PageHero>

      <Section id="prix" className="pt-0 sm:pt-0">
        <div className="grid gap-4 sm:gap-5 lg:grid-cols-2">
          <div className="reveal rounded-panel bg-electric p-7 sm:p-10">
            <h2 className="text-lead font-bold tracking-normal">{t("offers.price")}</h2>
            <p className="mt-2 text-title font-extrabold tracking-tight first-letter:uppercase">
              {offre.prix ? text(offre.prix.affichage) : t("offers.onQuote")}
            </p>
            <p className="mt-5 max-w-[46ch]">
              {offre.prix ? text(offre.prix.detail) : t("offers.onQuoteText")}
            </p>
          </div>
          {offre.delai ? (
            <div className="reveal rounded-panel bg-grape p-7 sm:p-10">
              <h2 className="text-lead font-bold tracking-normal">{t("offers.delay")}</h2>
              <p className="mt-2 text-title font-extrabold tracking-tight first-letter:uppercase">
                {text(offre.delai.affichage)}
              </p>
              <p className="mt-5 max-w-[46ch]">{text(offre.delai.detail)}</p>
            </div>
          ) : null}
          {!offre.delai && offre.illustration && Vignette ? (
            <div
              className={cn(
                "reveal rounded-panel p-7 sm:p-10",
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
                <li key={item.fr} className="border-t-2 border-ice-line py-6">
                  {text(item)}
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-20 grid gap-x-16 gap-y-8 lg:mt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
            <h2 className="max-w-[14ch] text-title">{text(offre.fonctionnalites.titre)}</h2>
            <dl>
              {offre.fonctionnalites.elements.map((item) => (
                <div key={item.titre.fr} className="border-t-2 border-ice-line py-7">
                  <dt>
                    <h3 className="text-title-sm">{text(item.titre)}</h3>
                  </dt>
                  <dd className="mt-3 max-w-[60ch] text-ink-soft">{text(item.texte)}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-20 rounded-panel bg-ice-deep p-7 sm:p-12 lg:mt-28">
            <h2 className="max-w-[20ch] text-title">{text(offre.preparation.titre)}</h2>
            <ul className="mt-8 grid gap-x-12 gap-y-3 md:grid-cols-2">
              {offre.preparation.elements.map((item) => (
                <li key={item.fr} className="flex gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-[0.55em] size-2.5 shrink-0 rounded-full bg-electric"
                  />
                  {text(item)}
                </li>
              ))}
            </ul>
            {offre.horsTarif ? (
              <>
                <h3 className="mt-10 text-title-sm">{t("offers.notIncluded")}</h3>
                <p className="mt-3 max-w-[62ch] text-ink-soft">
                  {text(offre.horsTarif)}{" "}
                  <Link href={href(ROUTES.pricing)} className="link">
                    {t("navigation.pricing")}
                  </Link>
                </p>
              </>
            ) : null}
          </div>
        </div>
      </Sheet>

      {offre.demo ? (
        <Section id="demo" aria-labelledby="demo-titre">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-16">
            <div className="reveal">
              <h2 id="demo-titre" className="text-title">
                {text(offre.demo.titre)}
              </h2>
              <p className="mt-5 text-mist">{text(offre.demo.texte)}</p>
              <Link href={href(offre.demo.chemin)} className="btn btn-quiet mt-8">
                {t("offers.demo")}
              </Link>
            </div>
            <div className="reveal">
              <FramedCapture
                capture={offre.demo.capture}
                locale={locale}
                sizes="(min-width: 1024px) 740px, 92vw"
              />
            </div>
          </div>
        </Section>
      ) : null}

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
            {realisations.length > 0 ? (
              <div>
                <h2 className="text-title-sm">{t("offers.relatedWork")}</h2>
                <ul className="mt-5 space-y-3">
                  {realisations.map((realisation) => (
                    <li key={realisation.slug}>
                      <Link
                        href={href(`${ROUTES.work}/${realisation.slug}`)}
                        className="link"
                      >
                        {text(realisation.titre)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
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
