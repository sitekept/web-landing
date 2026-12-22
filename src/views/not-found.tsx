import type { Metadata } from "next";
import Link from "next/link";
import { ROUTES } from "@/config/site";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { getMessage } from "@/lib/site-messages";

/**
 * Métadonnées de la page 404 : le `not-found.tsx` de chaque langue (HTML servi)
 * et toute page qui appelle `notFound()` (titre affiché ensuite par le
 * navigateur). Sans elles, la 404 reprend le titre de l'accueil et le
 * `index, follow` du layout racine, à côté du `noindex` que Next ajoute.
 */
export function notFoundMetadata(locale: SiteLocale): Metadata {
  return {
    title: `${getMessage(locale, "notFound.title")} | Sitekept`,
    description: getMessage(locale, "notFound.text"),
    robots: { index: false, follow: true },
  };
}

export function NotFoundView({ locale }: { locale: SiteLocale }) {
  const href = linkLocalizer(locale);
  const links = [
    [ROUTES.home, "navigation.home"],
    [ROUTES.work, "navigation.work"],
    [ROUTES.offers, "navigation.offers"],
    [ROUTES.blog, "navigation.blog"],
  ];

  return (
    <div className="relative px-5 pb-section pt-40 sm:px-8 sm:pt-56">
      <div className="mx-auto max-w-7xl">
        <h1 className="max-w-[14ch] text-hero">{getMessage(locale, "notFound.title")}</h1>
        <p className="mt-6 max-w-[46ch] text-lead text-mist">
          {getMessage(locale, "notFound.text")}
        </p>
        <ul className="mt-9 flex flex-wrap gap-3">
          {links.map(([path, key]) => (
            <li key={path}>
              <Link href={href(path)} className="btn btn-secondary">
                {getMessage(locale, key)}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
