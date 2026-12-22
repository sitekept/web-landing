import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookCall } from "@/components/site/book-call";
import { PageHero } from "@/components/site/page-hero";
import { Etiquette } from "@/components/site/realisation-card";
import { MilaJsonLd } from "@/components/structured-data";
import { ROUTES } from "@/config/site";
import { LeadButton } from "@/features/lead";
import { getLocalizedText, type SiteLocale } from "@/i18n/locale";
import { getRealisation } from "@/lib/content/realisations";
import { linkLocalizer } from "@/lib/localized-routes";
import { buildPageMetadata } from "@/lib/page-metadata";
import { getMessage } from "@/lib/site-messages";

/** Fiche `content/realisations/mila.json` : sans elle, la page n'existe pas. */
function getMila() {
  return getRealisation("mila") ?? notFound();
}

export function milaMetadata(locale: SiteLocale): Metadata {
  const mila = getMila();

  return buildPageMetadata({
    title: `${mila.titre} | ${mila.etiquette} | Sitekept`,
    description: getLocalizedText(mila.resume, locale),
    path: ROUTES.mila,
    locale,
  });
}

export function MilaView({ locale }: { locale: SiteLocale }) {
  const mila = getMila();
  const t = (key: string) => getMessage(locale, key, { name: mila.titre });

  return (
    <>
      <MilaJsonLd realisation={mila} locale={locale} />
      <PageHero
        locale={locale}
        title={mila.titre}
        crumbs={[
          { name: t("navigation.work"), path: ROUTES.work },
          { name: mila.titre, path: ROUTES.mila },
        ]}
        compact
      >
        {mila.etiquette ? <Etiquette label={mila.etiquette} /> : null}
        <p className="mt-5 max-w-[46ch] text-lead text-mist">
          {getLocalizedText(mila.resume, locale)}
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={mila.lien} target="_blank" rel="noopener noreferrer" className="btn btn-secondary">
            {t("work.openMila")}
          </a>
          <LeadButton
            locale={locale}
            cta="realisation-mila-page"
            label={t("work.likeThis")}
            variant="secondary"
          />
        </div>
      </PageHero>
      <div className="relative px-5 pb-section sm:px-8">
        <div className="mx-auto max-w-7xl">
          <Image
            src={mila.image}
            alt={t("work.preview")}
            width={1056}
            height={556}
            sizes="(min-width: 960px) 896px, 92vw"
            priority
            className="h-auto w-full max-w-4xl rounded-lg"
          />
          <Link
            href={linkLocalizer(locale)(ROUTES.work)}
            className="link mt-8 inline-flex min-h-11 items-center"
          >
            {t("work.back")}
          </Link>
        </div>
      </div>
      <BookCall locale={locale} />
    </>
  );
}
