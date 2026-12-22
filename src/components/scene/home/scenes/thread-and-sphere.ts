import { Group, Vector3 } from "three";
import { clamp01, ramp, settle, track } from "../track";
import { BLAST, PULL, STORY_SCREENS } from "../timeline";
import type { Frame, Stage, StoryScene } from "../types";
import { handedToFinale } from "./companion";

/**
 * Scènes 1 et 2, puis le guide : le S se déroule, son fil descend et s'enroule
 * en pelote, le verre naît autour, la sphère parle. Ensuite elle rapetisse et
 * emmène le fil d'une scène à l'autre.
 */

/** Le S. Le trait s'affine depuis le pied, puis le fil file par là. */
const UNROLL = { thin: [0.05, 0.44], pour: [0.05, 0.44], drain: [0.17, 0.9] } as const;
/** La pelote se forme, puis le verre. */
const WIND = { coil: [0.28, 0.92], glass: [0.7, 1.02] } as const;
/** Le téléphone, d'abord devant la sphère, l'a découverte. */
const JOINED = 7.98;
/** La sphère quitte sa place. */
const LEAVE = 1.96;
/** La sphère parle pendant son texte, puis se charge avant l'onde de choc. */
const talkAt = track([
  [0.95, 0],
  [1.2, 1],
  [1.85, 1],
  [2.1, 0.25],
  [BLAST.charge, 0.25],
  [BLAST.at - 0.04, 1],
  [PULL.from, 1],
  [PULL.to, 1],
  [PULL.to + 0.12, 0.4],
]);

/** Rayon de la sphère. Il tient derrière le téléphone, aux pubs. */
const SIZES = {
  landscape: track([
    [2, 1],
    [2.62, 0.35],
    [3.7, 0.35],
    [4.6, 0.24],
    [5.72, 0.24],
    [6.06, 0.42],
    [7.5, 0.42],
    [7.98, 0.76],
    [BLAST.charge + 0.04, 0.76],
    [BLAST.at - 0.02, 0.5],
  ]),
  portrait: track([
    [1.9, 1],
    [2.6, 0.92],
    [3.7, 0.92],
    [4.6, 0.3],
    [5.72, 0.3],
    [6.06, 0.5],
    [7.5, 0.5],
    [7.98, 0.7],
    [BLAST.charge + 0.04, 0.7],
    [BLAST.at - 0.02, 0.46],
  ]),
} as const;

/** Après l'onde : la sphère, regonflée, avale tout, puis se pose. */
const AFTER = {
  landscape: track([
    [PULL.from, 0.76],
    [PULL.to - 0.02, 1.16],
    [STORY_SCREENS - 0.03, 1],
  ]),
  portrait: track([
    [PULL.from, 0.7],
    [PULL.to - 0.02, 1.16],
    [STORY_SCREENS - 0.03, 1],
  ]),
} as const;

/** Longueur de fil que la sphère laisse derrière elle : il sort de l'image. */
const TRAILS = {
  landscape: track([
    [1.96, 9],
    [3.8, 9],
    [4.7, 4],
    [5.72, 4],
    [5.92, 2.5],
    [6.06, 0],
  ]),
  portrait: track([
    [1.96, 15],
    [3.8, 15],
    [4.7, 3.4],
    [5.72, 3.4],
    [5.92, 2.5],
    [6.06, 0],
  ]),
} as const;

/** La sphère, libérée, se détend d'un coup et dépasse un peu. */
const burst = (wave: number) =>
  wave <= 0 ? 0 : 1 - Math.exp(-7 * wave) * Math.cos(11 * wave) * (1 - ramp(wave, 0.8, 1.1));

export function createThreadAndSphere(stage: Stage): StoryScene {
  const { sphere, strand } = stage.cast;
  const { route } = stage;
  const { marks, logoLength } = route;
  const before = SIZES[stage.orientation];
  const after = AFTER[stage.orientation];
  const trail = TRAILS[stage.orientation];
  // La sphère avance le long du fil, d'une halte à l'autre.
  const journey = track([
    [LEAVE, marks.sphere],
    [2.72, marks.shop],
    [3.72, marks.shop],
    [4.7, marks.crm],
    [5.72, marks.crm],
    [6.06, marks.ads],
    [7.84, marks.ads],
    [8.02, marks.hub],
  ]);
  const position = new Vector3();
  const hook = new Vector3();

  return {
    object: new Group(),
    async prepare() {},
    update({ at, finale, time, wave, shot }: Frame) {
      // Scène 1 : le fil coule du pied du S jusqu'au centre de la pelote, et le S
      // se vide par le haut. Ensuite, il traîne derrière la sphère.
      const traveling = at > LEAVE;
      const head = traveling
        ? journey(at)
        : logoLength +
          (marks.sphere - logoLength) * ramp(at, UNROLL.pour[0], UNROLL.pour[1]);
      const tail = traveling
        ? Math.max(marks.sphere, head - trail(at))
        : -1 + (marks.sphere + 1) * ramp(at, UNROLL.drain[0], UNROLL.drain[1]);

      const glass = ramp(at, WIND.glass[0], WIND.glass[1]);
      const scale = before(at) + (after(at) - before(at)) * burst(wave);
      route.pointAt(traveling ? head : marks.sphere, position);
      if (!handedToFinale({ at, finale }))
        sphere.set({
          position,
          scale,
          turn: shot.turn,
          time,
          wound: settle(at, WIND.coil[0], WIND.coil[1], 1.5),
          glass,
          talk: talkAt(at),
          masked: traveling && at < JOINED,
        });

      // Le bout du fil rejoint le bout de la pelote quand il arrive au pôle.
      const hooked = ramp(head, marks.sphere - 1.6, marks.sphere);
      strand.set({
        tail,
        head,
        thin: clamp01((at - UNROLL.thin[0]) / (UNROLL.thin[1] - UNROLL.thin[0])),
        time,
        headSize: traveling ? scale : 1,
        hook: sphere.hook(hook).multiplyScalar(hooked),
        hooked,
        ball: { center: position, radius: scale, glass },
      });
    },
    dispose() {},
  };
}
