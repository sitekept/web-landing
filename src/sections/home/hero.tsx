import Link from "next/link";
import { SceneAnchor } from "@/components/scene";
import { BookButton } from "@/components/site/book-button";
import { ROUTES } from "@/config/site";
import { heroTagline, heroText } from "@/content/accueil";
import { getLocalizedText, type SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { getMessage } from "@/lib/site-messages";

export function HomeHero({ locale }: { locale: SiteLocale }) {
  return (
    <header
      id="hero"
      className="relative flex min-h-svh flex-col justify-end px-5 pb-14 pt-32 sm:px-8 sm:pb-20"
    >
      <SceneAnchor id="hero" />
      <div className="mx-auto w-full max-w-7xl">
        <h1 className="enter max-w-[11ch] text-giant">
          {getLocalizedText(heroTagline, locale)}
        </h1>
        <div className="mt-8 flex flex-col gap-8 lg:mt-12 lg:flex-row lg:items-end lg:justify-between">
          <p className="max-w-[44ch] text-lead text-mist">
            {getLocalizedText(heroText, locale)}
          </p>
          <div className="flex shrink-0 flex-wrap gap-3">
            <BookButton locale={locale} large />
            <Link
              href={linkLocalizer(locale)(ROUTES.work)}
              className="btn btn-lg btn-quiet"
            >
              {getMessage(locale, "home.seeWork")}
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
