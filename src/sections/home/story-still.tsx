import { storyStills } from "@/content/accueil";
import { getLocalizedText, type SiteLocale } from "@/i18n/locale";

/** Taille des images, en pixels. Mêmes cadres pour toutes les scènes. */
const WIDE = { width: 1600, height: 800 } as const;
const TALL = { width: 780, height: 1200 } as const;

/**
 * L'image fixe d'une scène, pour la version sans 3D. La version animée la cache
 * (`home.css`) : en chargement différé, elle n'est alors jamais téléchargée.
 */
export function StoryStill({
  scene,
  locale,
}: {
  scene: keyof typeof storyStills;
  locale: SiteLocale;
}) {
  const { file, localized, alt } = storyStills[scene];
  const base = `/accueil/${file}${localized ? `-${locale}` : ""}`;
  return (
    <picture className="story-still">
      <source
        media="(width < 48rem)"
        srcSet={`${base}-portrait.webp`}
        {...TALL}
      />
      <img
        src={`${base}-paysage.webp`}
        alt={getLocalizedText(alt, locale)}
        loading="lazy"
        decoding="async"
        {...WIDE}
      />
    </picture>
  );
}
