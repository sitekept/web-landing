import type { Metadata } from "next";
import { BookCall } from "@/components/site/book-call";
import type { SiteLocale } from "@/i18n/locale";
import { buildPageMetadata } from "@/lib/page-metadata";
import { getMessage } from "@/lib/site-messages";
import { FeaturedWork } from "@/sections/home/featured-work";
import { HomeHero } from "@/sections/home/hero";
import { Method } from "@/sections/home/method";
import { WhatWeBuild } from "@/sections/home/what-we-build";

export function homeMetadata(locale: SiteLocale): Metadata {
  return buildPageMetadata({
    title: getMessage(locale, "metadata.title"),
    description: getMessage(locale, "metadata.description"),
    path: "/",
    locale,
  });
}

const SCROLL_HINT = {
  fr: "Aller à la suite de la page",
  en: "Scroll to the rest of the page",
} as const;

/**
 * Flèche qui invite à défiler, posée au bas du premier écran. Lien d'ancre vers
 * la première section sous le héros (`#construire`) : il marche sans
 * JavaScript. Immobile si le visiteur demande moins d'animations (la classe
 * `scroll-hint-move` n'agit que sous `prefers-reduced-motion: no-preference`).
 */
function ScrollHint({ locale }: { locale: SiteLocale }) {
  return (
    <a
      href="#construire"
      aria-label={SCROLL_HINT[locale]}
      className="absolute bottom-1.5 left-1/2 flex size-11 -translate-x-1/2 items-center justify-center rounded-full text-mist hover:bg-night-line hover:text-white sm:bottom-4"
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="scroll-hint-move size-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 4v15M5.5 12.5 12 19l6.5-6.5" />
      </svg>
    </a>
  );
}

/** L'ordre des sections se change ici : chacune est indépendante des autres. */
export function HomeView({ locale }: { locale: SiteLocale }) {
  return (
    <>
      <div className="relative">
        <HomeHero locale={locale} />
        <ScrollHint locale={locale} />
      </div>
      <WhatWeBuild locale={locale} />
      <FeaturedWork locale={locale} />
      <Method locale={locale} />
      <BookCall locale={locale} />
    </>
  );
}
