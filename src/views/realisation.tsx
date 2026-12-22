import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookCall } from "@/components/site/book-call";
import { FramedCapture } from "@/components/site/framed-capture";
import { FurtherReading } from "@/components/site/further-reading";
import { PageHero } from "@/components/site/page-hero";
import { RealisationActions, StatusPill } from "@/components/site/realisation-card";
import { Sheet } from "@/components/site/section";
import { ToComplete } from "@/components/site/to-complete";
import { RealisationJsonLd } from "@/components/structured-data";
import { ROUTES } from "@/config/site";
import { FURTHER_TITLE, workItemLinks } from "@/content/maillage";
import { getLocalizedText, type SiteLocale } from "@/i18n/locale";
import { getRealisation, getRealisations } from "@/lib/content/realisations";
import { linkLocalizer } from "@/lib/localized-routes";
import { buildPageMetadata } from "@/lib/page-metadata";
import { getMessage } from "@/lib/site-messages";
import { notFoundMetadata } from "@/views/not-found";

export function getRealisationStaticParams() {
  return getRealisations().map(({ slug }) => ({ slug }));
}

export function realisationMetadata(locale: SiteLocale, slug: string): Metadata {
  const realisation = getRealisation(slug);
  if (!realisation) return notFoundMetadata(locale);

  const title = getLocalizedText(realisation.titre, locale);
  const type = getLocalizedText(realisation.type, locale);

  return buildPageMetadata({
    title: `${title} | ${type} | Sitekept`,
    description: getLocalizedText(realisation.metaDescription ?? realisation.resume, locale),
    path: `${ROUTES.work}/${slug}`,
    locale,
  });
}

export function RealisationView({
  locale,
  slug,
}: {
  locale: SiteLocale;
  slug: string;
}) {
  const realisation = getRealisation(slug);
  if (!realisation) notFound();

  const t = (key: string) => getMessage(locale, key);
  const text = (value: { fr: string; en: string }) => getLocalizedText(value, locale);
  const href = linkLocalizer(locale);
  const all = getRealisations();
  const next = all[(all.findIndex((item) => item.slug === slug) + 1) % all.length];
  const [cover, ...otherDesktop] = realisation.captures.filter(
    (item) => item.cadre === "ordinateur"
  );
  const mobiles = realisation.captures.filter((item) => item.cadre === "mobile");

  return (
    <>
      <RealisationJsonLd realisation={realisation} locale={locale} />
      <PageHero
        locale={locale}
        title={text(realisation.titre)}
        lead={text(realisation.resume)}
        crumbs={[
          { name: t("navigation.work"), path: ROUTES.work },
          { name: text(realisation.titre), path: `${ROUTES.work}/${slug}` },
        ]}
      >
        <ul className="flex flex-wrap gap-3">
          {realisation.liens.map((lien) => (
            <li key={lien.url}>
              <a
                href={lien.url}
                target="_blank"
                rel="noopener"
                className="btn btn-quiet"
              >
                {text(lien.label)}
              </a>
            </li>
          ))}
        </ul>
      </PageHero>

      {cover ? (
        <div className="relative px-5 pb-16 sm:px-8 sm:pb-24">
          <FramedCapture
            capture={cover}
            locale={locale}
            sizes="(min-width: 1344px) 1280px, 94vw"
            priority
            className="mx-auto max-w-7xl"
          />
        </div>
      ) : null}

      <Sheet>
        <div className="mx-auto max-w-(--container-sheet) px-5 py-section sm:px-8">
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] lg:gap-16">
            <dl className="space-y-6">
              <div>
                <dt className="text-ink-soft">{t("work.client")}</dt>
                <dd className="text-title-sm font-extrabold">{realisation.client}</dd>
              </div>
              <div>
                <dt className="text-ink-soft">{t("work.type")}</dt>
                <dd className="text-title-sm font-extrabold">{text(realisation.type)}</dd>
              </div>
              <div>
                <dt className="text-ink-soft">{t("work.status")}</dt>
                <dd className="mt-1.5">
                  <StatusPill statut={realisation.statut} locale={locale} />
                </dd>
              </div>
            </dl>
            <p className="max-w-[52ch] text-lead">{text(realisation.contexte)}</p>
          </div>

          <h2 className="mt-20 text-title lg:mt-28">
            {t(realisation.statut === "En cours" ? "work.building" : "work.built")}
          </h2>
          <dl className="mt-8 grid gap-x-16 md:grid-cols-2">
            {realisation.construit.map((item) => (
              <div key={item.titre.fr} className="border-t-2 border-ice-line py-7">
                <dt>
                  <h3 className="text-title-sm">{text(item.titre)}</h3>
                </dt>
                <dd className="mt-3 max-w-[46ch] text-ink-soft">{text(item.texte)}</dd>
              </div>
            ))}
          </dl>

          {realisation.chiffres.length > 0 ? (
            <dl
              aria-label={t("work.figures")}
              className="mt-16 flex flex-wrap gap-x-16 gap-y-8 rounded-panel bg-electric p-8 text-white sm:p-12"
            >
              {realisation.chiffres.map((item) => (
                <div key={item.libelle.fr} className="flex flex-col-reverse justify-end">
                  <dt className="max-w-[18ch]">{text(item.libelle)}</dt>
                  <dd className="text-hero font-extrabold tracking-tight">{item.valeur}</dd>
                </div>
              ))}
            </dl>
          ) : null}

          {realisation.video ? (
            <video
              controls
              preload="none"
              poster={cover?.src}
              className="mt-16 aspect-video w-full rounded-panel bg-night"
              src={realisation.video}
            />
          ) : null}

          {otherDesktop.length + mobiles.length > 0 ? (
            <div className="mt-16 flex flex-wrap items-start gap-6">
              {otherDesktop.map((item) => (
                <FramedCapture
                  key={item.src}
                  capture={item}
                  locale={locale}
                  sizes="(min-width: 1024px) 480px, 92vw"
                  className="min-w-[min(100%,20rem)] flex-1"
                />
              ))}
              {mobiles.map((item) => (
                <FramedCapture
                  key={item.src}
                  capture={item}
                  locale={locale}
                  sizes="260px"
                  className="mx-auto w-64"
                />
              ))}
            </div>
          ) : null}

          <div className="mt-16">
            <ToComplete items={realisation.aCompleter} />
          </div>

          <RealisationActions realisation={realisation} locale={locale} className="mt-16" />

          <FurtherReading
            id="plus-loin"
            locale={locale}
            className="mt-16 max-w-[42rem]"
            groups={[
              {
                title: FURTHER_TITLE[locale],
                links: workItemLinks(realisation.services[0]).map((link) => ({
                  to: link.to,
                  label: link.label[locale],
                })),
              },
            ]}
          />

          {next.slug !== slug ? (
            <p className="mt-12 text-lead">
              {t("work.next")}{" "}
              <Link href={href(`${ROUTES.work}/${next.slug}`)} className="link">
                {text(next.titre)}
              </Link>
            </p>
          ) : null}
        </div>
      </Sheet>
      <BookCall locale={locale} />
    </>
  );
}
