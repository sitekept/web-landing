import type { Metadata } from "next";
import { HomeScene } from "@/components/scene/home/home-scene";
import type { SiteLocale } from "@/i18n/locale";
import { buildPageMetadata } from "@/lib/page-metadata";
import { getMessage } from "@/lib/site-messages";
import { FeaturedWork } from "@/sections/home/featured-work";
import { HomeFinale } from "@/sections/home/finale";
import { Method } from "@/sections/home/method";
import { HomeStory } from "@/sections/home/story";

/** `NEXT_PUBLIC_SCENE=off` coupe la scène 3D : la page garde sa version fixe. */
const SCENE_ENABLED = process.env.NEXT_PUBLIC_SCENE !== "off";

export function homeMetadata(locale: SiteLocale): Metadata {
  return buildPageMetadata({
    title: getMessage(locale, "metadata.title"),
    description: getMessage(locale, "metadata.description"),
    path: "/",
    locale,
  });
}

/**
 * La scène 3D passe derrière tout (voir `home.css`). Elle mesure elle-même la
 * place des sections : leur ordre se change ici sans la toucher.
 */
export function HomeView({ locale }: { locale: SiteLocale }) {
  return (
    <>
      <HomeStory locale={locale} animated={SCENE_ENABLED} />
      <FeaturedWork locale={locale} />
      <Method locale={locale} />
      <HomeFinale locale={locale} animated={SCENE_ENABLED} />
      <HomeScene locale={locale} enabled={SCENE_ENABLED} />
    </>
  );
}
