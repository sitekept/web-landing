import { Group, Vector3 } from "three";
import { clamp01, ramp, settle, track } from "../track";
import type { Frame, Stage, StoryScene } from "../types";

/**
 * Scènes 1 et 2, puis le guide : le S se déroule, son fil descend et s'enroule
 * en pelote, le verre naît autour, la sphère parle. Ensuite elle rapetisse et
 * emmène le fil d'une scène à l'autre.
 */

/** Le S. Le trait s'affine depuis le pied, puis le fil file par là. */
const UNROLL = { thin: [0.1, 0.72], pour: [0.14, 1.02], drain: [0.3, 1.36] } as const;
/** La pelote se forme, puis le verre. */
const WIND = { coil: [0.94, 1.46], glass: [1.14, 1.5] } as const;
/** La sphère quitte sa place. */
const LEAVE = 2.6;
/** La sphère parle pendant son texte, puis se charge avant l'onde de choc. */
const talkAt = track([
  [1.46, 0],
  [1.75, 1],
  [2.4, 1],
  [2.7, 0.25],
  [9.1, 0.25],
  [9.5, 1],
  [9.7, 1],
  [10.2, 0.4],
]);

/** Rayon de la sphère. */
const SIZES = {
  landscape: track([
    [2.5, 1],
    [3.3, 0.4],
    [4.6, 0.4],
    [5.4, 0.3],
    [6.6, 0.3],
    [7.4, 0.5],
    [8.5, 0.5],
    [9.15, 1],
    [9.28, 1],
    [9.5, 0.72],
    [9.56, 1.16],
    [9.9, 1],
    [10.3, 1.12],
    [10.5, 1],
  ]),
  portrait: track([
    [2.5, 1],
    [3.3, 0.82],
    [4.6, 0.82],
    [5.4, 0.32],
    [6.6, 0.32],
    [7.4, 0.38],
    [8.5, 0.38],
    [9.15, 0.95],
    [9.28, 0.95],
    [9.5, 0.7],
    [9.56, 1.12],
    [9.9, 0.95],
    [10.3, 1.1],
    [10.5, 1],
  ]),
} as const;

/** Longueur de fil que la sphère laisse derrière elle : il sort de l'image. */
const TRAILS = {
  landscape: track([
    [2.6, 11],
    [4.8, 11],
    [5.4, 19],
    [6.5, 19],
    [7.3, 9],
    [8.6, 8],
    [9.1, 3],
    [9.3, 0],
  ]),
  portrait: track([
    [2.6, 17],
    [4.8, 17],
    [5.3, 26],
    [6.5, 26],
    [7.3, 11],
    [8.6, 11],
    [9, 0],
  ]),
} as const;

export function createThreadAndSphere(stage: Stage): StoryScene {
  const { sphere, strand } = stage.cast;
  const { route } = stage;
  const { marks, logoLength } = route;
  const size = SIZES[stage.orientation];
  const trail = TRAILS[stage.orientation];
  // La sphère avance le long du fil, d'une halte à l'autre.
  const journey = track([
    [LEAVE, marks.sphere],
    [3.42, marks.shop],
    [4.55, marks.shop],
    [5.5, marks.crm],
    [6.45, marks.crm],
    [7.5, marks.ads],
    [8.5, marks.ads],
    [9.2, marks.hub],
  ]);
  const position = new Vector3();
  const hook = new Vector3();

  return {
    object: new Group(),
    async prepare() {},
    update({ at, finale, time, shot }: Frame) {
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
      const scale = size(at);
      route.pointAt(traveling ? head : marks.sphere, position);
      if (finale === 0)
        sphere.set({
          position,
          scale,
          turn: shot.turn,
          time,
          wound: settle(at, WIND.coil[0], WIND.coil[1], 1.5),
          glass,
          talk: talkAt(at),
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
