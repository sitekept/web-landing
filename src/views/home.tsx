import type { Metadata } from "next";
import { BookCall } from "@/components/site/book-call";
import type { SiteLocale } from "@/i18n/locale";
import { buildPageMetadata } from "@/lib/page-metadata";
import { getMessage } from "@/lib/site-messages";
import { FeaturedWork } from "@/sections/home/featured-work";
import { HomeHero } from "@/sections/home/hero";
import { ScrollHint } from "@/sections/home/scroll-hint";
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

/** L'ordre des sections se change ici : chacune est indépendante des autres. */
export function HomeView({ locale }: { locale: SiteLocale }) {
  return (
    <>
      <div className="relative">
        <HomeHero locale={locale} />
        {/* Sur mobile, la flèche est à côté du bouton du héros (`HomeHero`). */}
        <ScrollHint
          locale={locale}
          className="absolute bottom-1.5 left-1/2 -translate-x-1/2 max-sm:hidden sm:bottom-4"
        />
      </div>
      <WhatWeBuild locale={locale} />
      <FeaturedWork locale={locale} />
      <Method locale={locale} />
      <BookCall locale={locale} />
    </>
  );
}
