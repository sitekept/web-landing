import { Group, Vector3 } from "three";
import { LOGO_FRAME, fitScale } from "../camera";
import { STORY_SCREENS } from "../timeline";
import { clamp01, ramp } from "../track";
import type { Frame, Layout, Shot, Stage, StoryScene } from "../types";
import { LEVELS, behind } from "../world";

/**
 * Après l'histoire : la sphère, posée à la place du S, monte avec l'écran final
 * en grossissant, puis se déroule en S au-dessus du bouton.
 *
 * Elle ne bouge pas dans le décor : c'est le cadrage qui la place à l'écran.
 * Toujours au centre de l'objectif, elle n'est donc jamais déformée.
 */

/** À cette distance du bord, en rayons, elle est hors de l'image, halo compris. */
export const OUT = 1.6;

/** La sphère posée, le S se déroule, puis plus rien ne bouge. */
export const MORPH = [0.45, 0.88] as const;

/**
 * La sphère est-elle passée à l'écran final ? L'écran final monte pendant la fin
 * de l'histoire : jusqu'au début du déroulé, elle reste à la dernière scène.
 */
export const handedToFinale = ({ at, finale }: Pick<Frame, "at" | "finale">) =>
  finale > MORPH[0] || (at >= STORY_SCREENS && finale > 0);

/**
 * Le cadrage, une fois l'histoire finie. `end` : le dernier de l'histoire.
 *
 * `told` : le cadrage de l'histoire à cet instant. Il est en retard sur un
 * défilement rapide : le trajet s'y ajoute, et la sphère le rejoint sans saut.
 */
export function createCompanionPath(
  { page }: Layout,
  end: Shot
): (scroll: number, told: Shot) => Shot {
  const letter = {
    x: page.finaleLetter.x + page.finaleLetter.width / 2,
    y: page.finaleLetter.y + page.finaleLetter.height / 2,
    scale: fitScale(page.finaleLetter, LOGO_FRAME),
  };

  return (scroll, told) => {
    // La place du S : elle monte avec la page, se colle, puis repart.
    const top = page.finaleTop - scroll;
    const leaving = Math.min(top + page.finaleHold, 0);
    const y = letter.y + Math.max(top, 0) + leaving;
    // La sphère prend la taille du S pendant qu'il monte à sa place.
    const grown = ramp(scroll, page.storyEnd, page.finaleTop);
    return {
      ...told,
      x: told.x + letter.x - end.x,
      y: told.y + y - end.y,
      scale: told.scale * (letter.scale / end.scale) ** grown,
    };
  };
}

/** Dernière pose de la sphère, au centre du décor de l'onde de choc. */
export function createCompanion(stage: Stage): StoryScene {
  const { sphere } = stage.cast;
  const position = new Vector3(...behind(0, LEVELS[stage.orientation].hub));
  return {
    object: new Group(),
    async prepare() {},
    update({ at, finale, time, shot }) {
      if (!handedToFinale({ at, finale })) return;
      const morph = clamp01(
        (finale - MORPH[0]) / (MORPH[1] - MORPH[0])
      );
      sphere.set({
        position,
        scale: 1,
        turn: shot.turn,
        time,
        talk: 0.4 * (1 - ramp(finale, MORPH[0], 0.6)),
        morph,
      });
    },
    dispose() {},
  };
}
