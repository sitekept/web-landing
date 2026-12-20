import { Group, Vector3 } from "three";
import { LOGO_FRAME, fitScale } from "../camera";
import { STORY_SCREENS } from "../timeline";
import { clamp01, ramp, track } from "../track";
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
 * Écran large : la sphère descend la page dans la marge de droite, et prend
 * plus de place entre deux sections. Écran étroit, sans marge : posée sur la
 * page, elle sort par le haut avec la fin de l'histoire, puis revient par le
 * bas dans l'espace entre les deux sections.
 */
export function createCompanionPath(
  { page, width, height }: Layout,
  end: Shot
): (scroll: number) => Shot {
  const roomy = page.gutter >= ROOMY;
  const letter: Spot = {
    x: page.finaleLetter.x + page.finaleLetter.width / 2,
    y: page.finaleLetter.y + page.finaleLetter.height / 2,
    scale: fitScale(page.finaleLetter, LOGO_FRAME),
  };

  const laneY = height * 0.46;
  const small = Math.min(page.gutter * 0.34, 46);
  const large = Math.min(page.gapHeight * 0.34, roomy ? 110 : 58);
  // Elle ne grossit qu'une fois la dernière carte passée : jamais dessus.
  const swell = track([
    [page.gap - page.gapHeight * 0.46, small],
    [page.gap + page.gapHeight * 0.06, large],
    [page.gap + page.gapHeight * 0.95, small],
  ]);
  const beside = (scroll: number): Spot => {
    const scale = swell(scroll + laneY);
    const inset = Math.max(page.gutter / 2, scale + page.gutter * 0.16);
    return { x: width - inset, y: laneY, scale };
  };
  const between = (scroll: number): Spot => ({
    x: width / 2,
    y: page.gap - scroll,
    scale: large,
  });

  /** Sur la page, la sphère a-t-elle quitté l'image quand le final arrive ? */
  const gone = page.gap - (page.finaleTop - height) < -large;
  const back = page.gap - height * 1.4;

  const follow = (scroll: number): Spot => {
    const past = Math.max(scroll - page.storyEnd, 0);
    if (roomy) return blend(end, beside(scroll), ramp(past, 0, height * 0.26));
    if (scroll > back) return between(scroll);
    return { ...end, y: end.y - past };
  };

  // Elle quitte la marge par-dessous le dernier texte, et grossit sur la
  // place du S, qui monte avec la page.
  const arrived = page.finaleTop - height * 0.12;
  const leaves = Math.min(page.textEnd - height * 0.66, arrived - height * 0.3);

  const finish = (scroll: number): Spot => {
    const top = page.finaleTop - scroll;
    // Section dépassée : le S repart avec elle.
    const leaving = Math.min(top + page.finaleHold, 0);
    const home = { ...letter, y: letter.y + Math.max(top, 0) + leaving };
    if (!roomy && gone) return top < height ? home : follow(scroll);
    const way = ramp(scroll, leaves, arrived);
    const spot = blend(follow(scroll), home, way);
    const scale = blend(spot, home, way * 0.5).scale;
    // Toujours sous le texte, tant qu'elle n'a pas pris la place du S.
    const below = page.textEnd - scroll + scale * 1.15;
    const under = mix(spot.y, Math.max(spot.y, below), ramp(way, 0, 0.05));
    return { x: spot.x, y: under, scale };
  };

  return (scroll) => ({
    target: end.target,
    turn: end.turn,
    tilt: end.tilt,
    ...finish(scroll),
  });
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
