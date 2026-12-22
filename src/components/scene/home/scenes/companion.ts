import { Group, Vector3 } from "three";
import { LOGO_FRAME, fitScale } from "../camera";
import { STORY_SCREENS } from "../timeline";
import { clamp01, ramp } from "../track";
import type { Layout, Shot, Stage, StoryScene } from "../types";
import { LEVELS, behind } from "../world";

/**
 * Après l'histoire : la petite sphère accompagne la page, puis se déroule en S
 * au-dessus du bouton final.
 *
 * Elle ne bouge pas dans le décor : c'est le cadrage qui la place à l'écran.
 * Toujours au centre de l'objectif, elle n'est donc jamais déformée.
 */

/** Marge à partir de laquelle la sphère tient à côté des sections, en pixels. */
const ROOMY = 60;

/** Avant que le S n'arrive, la sphère l'attend à cette hauteur de l'écran. */
const STAND = 0.56;

/** À cette distance du bord, en rayons, elle est hors de l'image, halo compris. */
export const OUT = 1.6;

/** La sphère posée, le S se déroule, puis plus rien ne bouge. */
const MORPH = [0.45, 0.88] as const;

type Spot = Pick<Shot, "x" | "y" | "scale">;

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Passe d'une place à l'autre ; la taille change en proportion. */
const blend = (from: Spot, to: Spot, t: number): Spot => ({
  x: mix(from.x, to.x, t),
  y: mix(from.y, to.y, t),
  scale: Math.exp(mix(Math.log(from.scale), Math.log(to.scale), t)),
});

/**
 * Le cadrage, une fois l'histoire finie. `end` : le dernier de l'histoire.
 *
 * Écran large : la sphère descend la page dans la marge de droite. Écran
 * étroit, sans marge : elle sort par le haut avec la fin de l'histoire, puis
 * revient par le bas, à la place du S.
 *
 * `told` : le cadrage de l'histoire à cet instant. Il est en retard sur un
 * défilement rapide : le trajet s'y ajoute, et la sphère le rejoint sans saut.
 */
export function createCompanionPath(
  { page, width, height }: Layout,
  end: Shot
): (scroll: number, told: Shot) => Shot {
  const roomy = page.gutter >= ROOMY;
  const letter: Spot = {
    x: page.finaleLetter.x + page.finaleLetter.width / 2,
    y: page.finaleLetter.y + page.finaleLetter.height / 2,
    scale: fitScale(page.finaleLetter, LOGO_FRAME),
  };
  /** La place du S : elle monte avec la page, se colle, puis repart. */
  const home = (scroll: number): Spot => {
    const top = page.finaleTop - scroll;
    const leaving = Math.min(top + page.finaleHold, 0);
    return { ...letter, y: letter.y + Math.max(top, 0) + leaving };
  };

  // Écran large, dans la marge.
  const small = Math.min(page.gutter * 0.34, 46);
  const lane: Spot = {
    x: width - Math.max(page.gutter / 2, small + page.gutter * 0.16),
    y: height * 0.46,
    scale: small,
  };
  // Dès que le dernier texte s'en va, elle quitte la marge et grossit vite, au
  // centre, sous ce texte, pour n'être jamais petite et seule dans l'image ;
  // puis elle attend le S au milieu de l'écran.
  const leaves = page.textEnd - height * 0.55;
  const beside = (scroll: number): Spot => {
    const past = Math.max(scroll - page.storyEnd, 0);
    // Elle rapetisse et gagne la marge avant de descendre : elle ne passe
    // jamais sur les étapes de la méthode.
    const shrink = ramp(past, 0, height * 0.14);
    const follow: Spot = {
      ...blend(end, lane, shrink),
      y: mix(end.y, lane.y, ramp(past, 0, height * 0.3)),
    };
    const way = ramp(scroll, leaves, leaves + height * 0.28);
    const rest = home(scroll);
    const spot = blend(follow, { ...rest, y: Math.min(rest.y, height * STAND) }, way);
    // Toujours sous le texte, tant qu'elle n'a pas pris la place du S.
    const below = page.textEnd - scroll + spot.scale * 1.15;
    return { ...spot, y: mix(spot.y, Math.max(spot.y, below), ramp(way, 0, 0.05)) };
  };

  // Écran étroit. La place du S entre par le bas à `enters`. La sphère doit
  // être sortie par le haut avant : elle monte avec la page, plus vite s'il le
  // faut. Section très courte : elle revient un peu plus tard, d'un peu plus bas.
  const enters = page.finaleTop + letter.y - OUT * letter.scale - height;
  const swaps = Math.max(enters, page.storyEnd + height * 0.25);
  const climb = Math.max((end.y + OUT * end.scale) / (swaps - page.storyEnd), 1);
  const around = (scroll: number): Spot => {
    if (scroll < swaps) return { ...end, y: end.y - climb * Math.max(scroll - page.storyEnd, 0) };
    const spot = home(scroll);
    const late = (swaps - enters) * (1 - ramp(scroll, swaps, swaps + height * 0.3));
    return { ...spot, y: spot.y + late };
  };

  const path = roomy ? beside : around;
  return (scroll, told) => {
    const spot = path(scroll);
    return {
      ...told,
      x: told.x + spot.x - end.x,
      y: told.y + spot.y - end.y,
      scale: (told.scale * spot.scale) / end.scale,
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
      if (at < STORY_SCREENS && finale === 0) return;
      const morph = clamp01(
        (finale - MORPH[0]) / (MORPH[1] - MORPH[0])
      );
      sphere.set({
        position,
        scale: 1,
        turn: shot.turn,
        time,
        talk: 0.4 * (1 - ramp(finale, 0.3, 0.5)),
        morph,
      });
    },
    dispose() {},
  };
}
