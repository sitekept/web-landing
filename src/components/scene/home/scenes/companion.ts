import { Group, Vector3 } from "three";
import { LOGO_FRAME, fitScale } from "../camera";
import { STORY_SCREENS } from "../timeline";
import { clamp01, ramp, track } from "../track";
import type { Layout, Shot, Stage, StoryScene } from "../types";
import { LEVEL, behind } from "../world";

/**
 * Après l'histoire : la petite sphère accompagne la page, puis se déroule en S
 * au-dessus du bouton final.
 *
 * Elle ne bouge pas dans le décor : c'est le cadrage qui la place à l'écran.
 * Toujours au centre de l'objectif, elle n'est donc jamais déformée.
 */

/** Marge à partir de laquelle la sphère tient à côté des sections, en pixels. */
const ROOMY = 60;

/** La sphère vient se placer, puis le S se déroule, puis plus rien ne bouge. */
const FINALE = { settle: [0.16, 0.52], morph: [0.5, 0.89] } as const;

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
): (scroll: number, finale: number) => Shot {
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
    if (roomy) return blend(end, beside(scroll), ramp(past, 0, height * 0.62));
    if (scroll > back) return between(scroll);
    return { ...end, y: end.y - past };
  };

  const finish = (scroll: number, finale: number): Spot => {
    const top = page.finaleTop - scroll;
    // Section dépassée : le S repart avec elle.
    const leaving = Math.min(top + page.finaleHold, 0);
    if (!roomy && gone)
      return { ...letter, y: letter.y + Math.max(top, 0) + leaving };
    const spot = blend(
      follow(scroll),
      letter,
      ramp(finale, FINALE.settle[0], FINALE.settle[1])
    );
    return { ...spot, y: spot.y + leaving };
  };

  return (scroll, finale) => ({
    target: end.target,
    turn: end.turn,
    tilt: end.tilt,
    ...(finale > 0 ? finish(scroll, finale) : follow(scroll)),
  });
}

/** Dernière pose de la sphère, au centre du décor de l'onde de choc. */
export function createCompanion(stage: Stage): StoryScene {
  const { sphere } = stage.cast;
  const position = new Vector3(...behind(0, LEVEL.hub));
  return {
    object: new Group(),
    async prepare() {},
    update({ at, finale, time, shot }) {
      if (at < STORY_SCREENS && finale === 0) return;
      const morph = clamp01(
        (finale - FINALE.morph[0]) / (FINALE.morph[1] - FINALE.morph[0])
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
