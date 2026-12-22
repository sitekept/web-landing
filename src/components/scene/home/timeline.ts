/**
 * Le minutage de l'histoire. Données pures : lues par la page (hauteur de la
 * section), par les textes et par la scène 3D.
 *
 * Unité : l'écran de défilement. `1.5` veut dire « quand on a fait défiler une
 * fois et demie la hauteur de l'écran », hors pause du site vitrine (`SHOWCASE`).
 */
import type { StoryPanelId } from "@/content/accueil";

export type SceneId = "letter" | StoryPanelId | "shockwave";

/** Début et fin de chaque scène. */
export const SCENES: Record<SceneId, readonly [start: number, end: number]> = {
  letter: [0, 0.95],
  sphere: [0.95, 2.25],
  shop: [2.25, 3.85],
  crm: [3.85, 5.85],
  ads: [5.85, 7.55],
  shockwave: [7.55, 9.6],
};

/** Durée totale : la fin de la dernière scène. */
export const STORY_SCREENS = SCENES.shockwave[1];

/**
 * Le site vitrine. À ce moment du récit, l'histoire se fige pendant `lasts`
 * écrans de défilement : la boutique remonte dans les deux écrans et le site
 * vitrine arrive par le bas. Tous les moments de ce dossier restent comptés sans
 * cette pause.
 */
export const SHOWCASE = { at: 3.46, lasts: 1.4 } as const;

/** Hauteur à faire défiler, pause comprise. */
export const SCROLL_SCREENS = STORY_SCREENS + SHOWCASE.lasts;

/** Du récit au défilement, en écrans. `showcase` : avancée dans la pause. */
export const toScroll = (at: number, showcase = at > SHOWCASE.at ? 1 : 0) =>
  at + SHOWCASE.lasts * showcase;

/** Du défilement au récit, en écrans. */
export function toStory(scroll: number): number {
  if (scroll >= SCROLL_SCREENS) return STORY_SCREENS;
  return Math.max(Math.min(scroll, SHOWCASE.at), scroll - SHOWCASE.lasts);
}

/** Avancée dans la pause, de 0 à 1. */
export const showcaseAt = (scroll: number) =>
  Math.min(Math.max((scroll - SHOWCASE.at) / SHOWCASE.lasts, 0), 1);

/**
 * « Comment on travaille » monte par-dessus la fin de l'histoire, sur cette part
 * d'écran : il entre pendant que tout s'engouffre dans la sphère.
 */
export const OVERLAP = 0.8;

/** Le titre de l'accueil monte avec le S, et sort sous la navigation. */
export const HERO_EXIT = [0.06, 0.46] as const;

/** Textes : arrivée du titre, puis départ du bloc. */
export const CAPTIONS: Record<StoryPanelId, { enter: number; exit: number }> = {
  sphere: { enter: 0.98, exit: 1.8 },
  shop: { enter: 2.56, exit: 3.48 },
  // Le texte du CRM a disparu avant que le téléphone des pubs n'entre (5,62).
  crm: { enter: 4.5, exit: 5.38 },
  ads: { enter: 6.08, exit: 7.32 },
};

/**
 * Durée d'une arrivée et d'un départ, et retard de la ligne sur le titre.
 * `rise` : le texte arrive de plus bas, de ce nombre de pixels.
 */
export const CAPTION_MOTION = { enter: 0.26, exit: 0.2, line: 0.1, lineExit: 0.04, rise: 72 } as const;

/** Le texte d'un panneau a complètement disparu (opacité 0) à ce moment. */
export const captionGone = (id: StoryPanelId) =>
  CAPTIONS[id].exit + CAPTION_MOTION.lineExit + CAPTION_MOTION.exit;

/**
 * L'onde de choc. Franchir `at` la déclenche ; elle joue ensuite en temps réel
 * (`wave.ts`). Avant et après, l'image ne dépend que du défilement.
 */
export const BLAST = { at: 8.4, charge: 8.02 } as const;

/** Tout est aspiré dans la sphère. */
export const PULL = { from: 8.8, to: 9.12 } as const;

/** Où mène la flèche du premier écran : la sphère, texte affiché. */
export const FIRST_STOP = 1.5;

export function sceneAt(at: number): SceneId {
  const ids = Object.keys(SCENES) as SceneId[];
  return ids.find((id) => at < SCENES[id][1]) ?? "shockwave";
}
