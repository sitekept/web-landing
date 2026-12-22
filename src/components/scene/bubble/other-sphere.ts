import { SCENES, SCROLL_SCREENS, toScroll } from "../home/timeline";
import { clamp01 } from "../home/track";

/**
 * Jamais deux sphères à l'écran. Deux pages en ont déjà une : l'accueil, pendant
 * son animation, et « IA et automatisation », en haut de page.
 */
export interface Turn {
  /** Part de présence laissée à la bulle, de 0 à 1. */
  open: number;
  /** Défilement à partir duquel elle peut se montrer : son trajet y commence. */
  from: number;
  /** Son tour approche : elle se prépare, invisible. */
  soon: boolean;
}

/** Une fois l'autre sphère sortie, distance pendant laquelle la bulle apparaît. */
const FADE = 140;

/** À l'accueil, elle se prépare dès la scène des pubs. */
const SOON = toScroll(SCENES.ads[0]) / SCROLL_SCREENS;

/** Mesure la page une fois ; la réponse se lit ensuite à chaque image. */
export function measureTurn(still: boolean): () => Turn {
  const { scrollY, innerHeight } = window;
  /** Ouvert quand le bas de `box` est passé au-dessus de l'écran. */
  const past = (box: Element) => {
    const from = scrollY + box.getBoundingClientRect().bottom;
    return () => ({ open: clamp01((window.scrollY - from) / FADE), from, soon: true });
  };

  const banner = document.querySelector('[data-service-banner="sphere"]');
  if (banner) return past(banner);

  const story = document.querySelector<HTMLElement>("[data-story]");
  const finale = document.querySelector<HTMLElement>("[data-finale]");
  if (!story || !finale) return () => ({ open: 1, from: 0, soon: true });
  // Version fixe : la sphère est dans une image de l'histoire.
  if (still) return past(story);

  const { top, height } = story.getBoundingClientRect();
  const ads = scrollY + top + (height - innerHeight) * SOON;
  const from = scrollY + finale.getBoundingClientRect().bottom - innerHeight;
  const fixed = past(story);
  return () => {
    if (story.dataset.story === "static") return fixed();
    // La sphère finit en S : la scène le signale (`home/engine.ts`).
    const open = finale.dataset.sphere === "gone" ? 1 : 0;
    return { open, from, soon: window.scrollY >= ads };
  };
}

/**
 * L'accueil finit avec son animation : il ne reste à la bulle que l'écran final.
 * Rend la hauteur où elle s'y tient, au-dessus du pied de page une fois celui-ci
 * arrivé, ou `null` sur les autres pages.
 */
export function measurePerch(height: number, size: number, end: number): number | null {
  const finale = document.querySelector("[data-finale]");
  if (!finale) return null;
  const floor = window.scrollY + finale.getBoundingClientRect().bottom - end - size / 2 - 20;
  // Sur téléphone, le pied de page prend tout l'écran : plus haut, il l'atteint plus tard.
  return floor < size * 1.4 ? height * 0.18 : Math.min(height * 0.36, floor);
}
