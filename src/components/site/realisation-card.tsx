import Link from "next/link";
import { FramedCapture } from "@/components/site/framed-capture";
import { VIGNETTES } from "@/components/site/vignettes";
import { ROUTES } from "@/config/site";
import { getLocalizedText, type SiteLocale } from "@/i18n/locale";
import type { Realisation } from "@/lib/content/realisations";
import { linkLocalizer } from "@/lib/localized-routes";
import { getMessage } from "@/lib/site-messages";
import { cn } from "@/lib/utils";

export function StatusPill({
  statut,
  locale,
}: {
  statut: Realisation["statut"];
  locale: SiteLocale;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-3.5 py-1 text-base font-bold",
        statut === "En cours" ? "bg-grape text-white" : "bg-ice-deep text-ink"
      )}
    >
      {getMessage(locale, statut === "En cours" ? "work.inProgress" : "work.delivered")}
    </span>
  );
}

/** Une réalisation dans une liste. `wide` : toute la largeur, capture à côté. */
function RealisationCard({
  realisation,
  locale,
  wide,
}: {
  realisation: Realisation;
  locale: SiteLocale;
  wide: boolean;
}) {
  const desktop = realisation.captures.find((item) => item.cadre === "ordinateur");
  const Vignette = realisation.illustration && VIGNETTES[realisation.illustration];
  const mobile = realisation.captures.find((item) => item.cadre === "mobile");

  return (
    <li
      className={cn(
        "reveal group relative flex flex-col overflow-hidden rounded-panel bg-ice text-ink",
        wide && "lg:col-span-2",
        wide && desktop && "lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
      )}
    >
      <div className="flex flex-col p-7 sm:p-10">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <StatusPill statut={realisation.statut} locale={locale} />
          <span className="text-ink-soft">{getLocalizedText(realisation.type, locale)}</span>
        </div>
        <h3 className="mt-5 text-title">
          <Link
            href={linkLocalizer(locale)(`${ROUTES.work}/${realisation.slug}`)}
            className="after:absolute after:inset-0 after:rounded-panel"
          >
            {getLocalizedText(realisation.titre, locale)}
          </Link>
        </h3>
        <p className="mt-4 max-w-[46ch] text-ink-soft">
          {getLocalizedText(realisation.resume, locale)}
        </p>
      </div>
      {desktop ? (
        <div className="relative mt-auto pl-7 sm:pl-10 lg:pt-10">
          <div className="translate-y-3 transition-transform duration-500 ease-bounce group-hover:translate-y-0">
            <FramedCapture
              capture={desktop}
              locale={locale}
              sizes={wide ? "(min-width: 1024px) 720px, 92vw" : "(min-width: 1024px) 600px, 92vw"}
              className="aspect-[16/11] rounded-b-none rounded-r-none"
            />
          </div>
          {wide && mobile ? (
            <FramedCapture
              capture={mobile}
              locale={locale}
              sizes="200px"
              className="absolute -bottom-24 left-2 hidden w-44 transition-transform delay-75 duration-500 ease-bounce group-hover:-translate-y-4 sm:block lg:-left-6"
            />
          ) : null}
        </div>
      ) : null}
      {!desktop && Vignette ? (
        <div className="mx-7 mb-7 mt-auto rounded-inset bg-grape p-7 sm:mx-10 sm:mb-10 sm:p-10">
          <div className="mx-auto max-w-[22rem]">
            <Vignette />
          </div>
        </div>
      ) : null}
    </li>
  );
}

/**
 * Grille des réalisations : la première en large, les suivantes par deux, et la
 * dernière en large si elle reste seule sur sa ligne.
 */
export function RealisationGrid({
  realisations,
  locale,
}: {
  realisations: Realisation[];
  locale: SiteLocale;
}) {
  const lastIsAlone = realisations.length % 2 === 0;

  return (
    <ul className="grid gap-4 sm:gap-5 lg:grid-cols-2">
      {realisations.map((realisation, index) => (
        <RealisationCard
          key={realisation.slug}
          realisation={realisation}
          locale={locale}
          wide={index === 0 || (lastIsAlone && index === realisations.length - 1)}
        />
      ))}
    </ul>
  );
}
