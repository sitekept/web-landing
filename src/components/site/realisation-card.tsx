import Image from "next/image";
import Link from "next/link";
import { ROUTES } from "@/config/site";
import { LeadButton } from "@/features/lead";
import { getLocalizedText, type SiteLocale } from "@/i18n/locale";
import type { Realisation } from "@/lib/content/realisations";
import { linkLocalizer } from "@/lib/localized-routes";
import { getMessage } from "@/lib/site-messages";

export function Etiquette({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center rounded-full bg-grape px-3.5 py-1 text-base font-bold text-white">
      {label}
    </span>
  );
}

/**
 * Une carte : aperçu, titre, description, puis les deux boutons, alignés en bas
 * de carte d'une colonne à l'autre.
 */
function RealisationCard({
  realisation,
  locale,
}: {
  realisation: Realisation;
  locale: SiteLocale;
}) {
  const { slug, titre, etiquette, image, lien } = realisation;
  const t = (key: string) => getMessage(locale, key, { name: titre });
  // Projet à page dédiée : toute la carte y mène, les boutons restent au-dessus.
  const page = `${ROUTES.work}/${slug}` === ROUTES.mila ? ROUTES.mila : undefined;

  return (
    <li className="reveal relative flex flex-col overflow-hidden rounded-panel bg-ice text-ink">
      <div className="relative aspect-[19/10] bg-ice-deep">
        <Image
          src={image}
          alt={t("work.preview")}
          fill
          sizes="(min-width: 1344px) 414px, (min-width: 1280px) 31vw, (min-width: 1024px) 47vw, 92vw"
          className="object-cover object-top"
        />
      </div>
      <div className="flex grow flex-col p-7 sm:p-8">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <h3 className="text-title-sm">
            {page ? (
              <Link
                href={linkLocalizer(locale)(page)}
                className="link after:absolute after:inset-0 after:rounded-panel focus-visible:outline-electric"
              >
                {titre}
              </Link>
            ) : (
              titre
            )}
          </h3>
          {etiquette ? <Etiquette label={etiquette} /> : null}
        </div>
        <p className="mt-4 text-ink-soft">
          {getLocalizedText(realisation.resume, locale)}
        </p>
        <div className="relative z-10 mt-auto flex flex-wrap gap-3 pt-7">
          <a
            href={lien}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t("work.visitName")}
            className="btn btn-ice grow focus-visible:outline-electric"
          >
            {t("work.visit")}
          </a>
          <LeadButton
            locale={locale}
            cta={`realisation-${slug}`}
            label={t("work.likeThis")}
            accessibleLabel={`${t("work.likeThis")} : ${titre}`}
            variant="night"
            className="grow focus-visible:outline-electric"
          />
        </div>
      </div>
    </li>
  );
}

/** Grille des réalisations : une colonne sur mobile, puis deux, puis trois. */
export function RealisationGrid({
  realisations,
  locale,
}: {
  realisations: Realisation[];
  locale: SiteLocale;
}) {
  return (
    <ul className="grid gap-4 sm:gap-5 lg:grid-cols-2 xl:grid-cols-3">
      {realisations.map((realisation) => (
        <RealisationCard
          key={realisation.slug}
          realisation={realisation}
          locale={locale}
        />
      ))}
    </ul>
  );
}
