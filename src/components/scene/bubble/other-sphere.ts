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
}

/** Une fois l'autre sphère sortie, distance pendant laquelle la bulle apparaît. */
const FADE = 140;

/** Ouvert quand le bas de `box` est passé au-dessus de l'écran. */
function past(box: Element): Turn {
  const { bottom } = box.getBoundingClientRect();
  return { open: clamp01(-bottom / FADE), from: window.scrollY + bottom };
}

export function readTurn(still: boolean): Turn {
  const banner = document.querySelector('[data-service-banner="sphere"]');
  if (banner) return past(banner);

  const story = document.querySelector<HTMLElement>("[data-story]");
  if (!story) return { open: 1, from: 0 };
  // Version fixe : la sphère est dans une image de l'histoire.
  if (still || story.dataset.story === "static") return past(story);

  // La sphère finit en S, puis le S dessiné dans la page prend le relais :
  // `--pose` vaut alors 1 (voir `home/engine.ts`).
  const finale = document.querySelector("[data-finale]");
  const stage = finale?.querySelector<HTMLElement>("[data-finale-stage]");
  if (!finale || !stage) return { open: 0, from: 0 };
  const pose = Number(stage.style.getPropertyValue("--pose"));
  const { bottom } = finale.getBoundingClientRect();
  return { open: pose === 1 ? 1 : 0, from: window.scrollY + bottom - window.innerHeight };
}
