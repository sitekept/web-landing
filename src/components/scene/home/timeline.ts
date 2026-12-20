/**
 * Le minutage de l'histoire. Données pures : lues par la page (hauteur de la
 * section), par les textes et par la scène 3D.
 *
 * Unité : l'écran de défilement. `1.5` veut dire « quand on a fait défiler une
 * fois et demie la hauteur de l'écran ».
 */
import type { StoryPanelId } from "@/content/accueil";

export type SceneId = "letter" | StoryPanelId | "shockwave";

/** Début et fin de chaque scène. */
export const SCENES: Record<SceneId, readonly [start: number, end: number]> = {
  letter: [0, 1.3],
  sphere: [1.3, 3.0],
  shop: [3.0, 4.7],
  crm: [4.7, 7.0],
  ads: [7.0, 9.0],
  shockwave: [9.0, 10.6],
};

/** Durée totale : la fin de la dernière scène. */
export const STORY_SCREENS = SCENES.shockwave[1];

/** Le titre de l'accueil s'en va entre ces deux moments. */
export const HERO_EXIT = [0.06, 0.32] as const;

/** Textes : arrivée du titre, puis départ du bloc. */
export const CAPTIONS: Record<StoryPanelId, { enter: number; exit: number }> = {
  sphere: { enter: 1.5, exit: 2.4 },
  shop: { enter: 3.3, exit: 4.45 },
  crm: { enter: 5.25, exit: 6.6 },
  ads: { enter: 7.3, exit: 8.45 },
};

/** Durée d'une arrivée et d'un départ, et retard de la ligne sur le titre. */
export const CAPTION_MOTION = { enter: 0.3, exit: 0.22, line: 0.16 } as const;

/** Où mène la flèche du premier écran : la sphère, texte affiché. */
export const FIRST_STOP = 2.1;

export function sceneAt(at: number): SceneId {
  const ids = Object.keys(SCENES) as SceneId[];
  return ids.find((id) => at < SCENES[id][1]) ?? "shockwave";
}
