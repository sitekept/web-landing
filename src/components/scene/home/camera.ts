import { MathUtils, PerspectiveCamera } from "three";
import { STORY_SCREENS } from "./timeline";
import { ramp, track, type Key, type Triple } from "./track";
import type { Box, Layout, Orientation, Shot, ZoneName } from "./types";
import { LEVELS, behind } from "./world";

/**
 * Le trajet de la caméra. Chaque clé dit quoi viser, quelle largeur et quelle
 * hauteur de décor doivent tenir dans l'image, et dans quelle zone de l'écran.
 * La distance s'en déduit : le cadrage tient à toutes les tailles d'écran, et
 * laisse toujours sa place au texte.
 */
interface CameraKey {
  at: number;
  target: Triple;
  /** Largeur et hauteur à montrer, en unités de scène. */
  fit: readonly [width: number, height: number];
  zone: ZoneName;
  /** Cale le cadre en bas de la zone au lieu de le centrer. */
  low?: boolean;
  /** Angles en degrés. 180 : derrière l'ordinateur. */
  turn?: number;
  tilt?: number;
}

/** Le S occupe exactement le cadre de son dessin SVG (voir `logo-rails.ts`). */
export const LOGO_FRAME = [1.7834, 2.0814] as const;

const { landscape: L, portrait: U } = LEVELS;
const BACK = 180;

// prettier-ignore
const KEYS: Record<Orientation, CameraKey[]> = {
  landscape: [
    { at: 0, target: [0, 0, 0], fit: LOGO_FRAME, zone: "letter" },
    { at: 0.06, target: [0, 0, 0], fit: LOGO_FRAME, zone: "letter" },
    // De près : le fil qui file, la pelote qui commence.
    { at: 0.43, target: [-0.1, -2.15, 0.2], fit: [1.5, 1.5], zone: "sphere" },
    { at: 0.95, target: [0, L.sphere, 0], fit: [2.12, 2.12], zone: "sphere" },
    { at: 1.95, target: [0, L.sphere, 0], fit: [2.06, 2.06], zone: "sphere" },
    // L'ordinateur entier, pied compris, au-dessus du texte.
    { at: 2.65, target: [0.58, L.shop - 0.47, 0.2], fit: [6.9, 4.42], zone: "shop", turn: -7, tilt: 2 },
    { at: 3.68, target: [0.58, L.shop - 0.47, 0.2], fit: [6.82, 4.36], zone: "shop", turn: -3, tilt: 2 },
    { at: 4.2, target: [0.5, L.shop + 0.15, -3.8], fit: [7.4, 3.8], zone: "crm", turn: 120, tilt: 5 },
    { at: 4.7, target: behind(1.54, L.shop + 0.12), fit: [7.8, 4], zone: "crm", turn: BACK },
    { at: 5.64, target: behind(1.54, L.shop + 0.12), fit: [7.65, 3.95], zone: "crm", turn: BACK },
    { at: 5.98, target: behind(0, L.hub), fit: [7.4, 4.9], zone: "ads", turn: BACK },
    { at: 7.42, target: behind(0, L.hub), fit: [7.3, 4.85], zone: "ads", turn: BACK },
    { at: 8.02, target: behind(-0.39, L.hub), fit: [7.45, 4.35], zone: "full", turn: BACK },
    { at: 8.4, target: behind(-0.36, L.hub), fit: [7.2, 4.2], zone: "full", turn: BACK },
    { at: 8.8, target: behind(-0.39, L.hub), fit: [7.5, 4.4], zone: "full", turn: BACK },
    { at: STORY_SCREENS, target: behind(0, L.hub), fit: [2.3, 2.3], zone: "end", turn: BACK },
  ],
  portrait: [
    { at: 0, target: [0, 0, 0], fit: LOGO_FRAME, zone: "letter" },
    { at: 0.06, target: [0, 0, 0], fit: LOGO_FRAME, zone: "letter" },
    { at: 0.43, target: [-0.1, -2.15, 0.2], fit: [1.5, 1.6], zone: "sphere" },
    { at: 0.95, target: [0, U.sphere, 0], fit: [2.12, 2.2], zone: "sphere" },
    { at: 1.95, target: [0, U.sphere, 0], fit: [2.06, 2.1], zone: "sphere" },
    // Les deux écrans entiers, l'un sous l'autre, jusqu'au texte.
    { at: 2.65, target: [0, U.shop - 2.6, 0.4], fit: [5.5, 8.9], zone: "shop", turn: -6, tilt: 2, low: true },
    { at: 3.68, target: [0, U.shop - 2.6, 0.4], fit: [5.45, 8.8], zone: "shop", turn: -2, tilt: 2, low: true },
    { at: 4.2, target: [0.1, U.shop + 0.3, -3.3], fit: [4.1, 4.7], zone: "crm", turn: 92, tilt: 5 },
    { at: 4.7, target: behind(0, U.shop + 0.98), fit: [4.72, 6.6], zone: "crm", turn: BACK },
    { at: 5.0, target: behind(0, U.shop + 0.98), fit: [4.72, 6.6], zone: "crm", turn: BACK },
    // Les trois panneaux ensemble, tant que le texte est là.
    { at: 5.28, target: behind(0, U.shop - 0.57), fit: [5.15, 9.85], zone: "crm", turn: BACK },
    { at: 5.66, target: behind(0, U.shop - 0.57), fit: [5.15, 9.85], zone: "crm", turn: BACK },
    { at: 5.98, target: behind(0, U.hub), fit: [4.6, 6.75], zone: "ads", turn: BACK },
    { at: 7.42, target: behind(0, U.hub), fit: [4.55, 6.7], zone: "ads", turn: BACK },
    { at: 8.02, target: behind(0, U.hub - 0.05), fit: [3.45, 7.95], zone: "full", turn: BACK },
    { at: 8.4, target: behind(0, U.hub - 0.05), fit: [3.4, 7.8], zone: "full", turn: BACK },
    { at: 8.8, target: behind(0, U.hub - 0.05), fit: [3.45, 7.95], zone: "full", turn: BACK },
    { at: STORY_SCREENS, target: behind(0, U.hub), fit: [2.5, 2.5], zone: "end", turn: BACK },
  ],
};

/** L'onde de choc secoue l'image, une seule fois, puis la laisse se calmer. */
const SHAKE = { pixels: 15, lasts: 0.42 } as const;

export function fitScale(
  zone: Box,
  [width, height]: readonly [number, number]
): number {
  return Math.min(zone.width / width, zone.height / height);
}

export function createCameraPath(
  layout: Layout
): (at: number, wave: number) => Shot {
  const keys = KEYS[layout.orientation];
  const read = (value: (key: CameraKey) => number) =>
    track(keys.map((key): Key => [key.at, value(key)]));
  const zone = (key: CameraKey) => layout.zones[key.zone];

  const x = read((key) => key.target[0]);
  const y = read((key) => key.target[1]);
  const z = read((key) => key.target[2]);
  const turn = read((key) => MathUtils.degToRad(key.turn ?? 0));
  const tilt = read((key) => MathUtils.degToRad(key.tilt ?? 0));
  // Le zoom se règle en proportion : il paraît alors régulier.
  const zoom = read((key) => Math.log(fitScale(zone(key), key.fit)));
  const screenX = read((key) => zone(key).x + zone(key).width / 2);
  const screenY = read((key) => {
    const { y: top, height } = zone(key);
    if (!key.low) return top + height / 2;
    return top + height - (fitScale(zone(key), key.fit) * key.fit[1]) / 2;
  });

  return (at, wave) => {
    const force =
      wave > 0 ? SHAKE.pixels * (1 - ramp(wave, 0, SHAKE.lasts)) : 0;
    const beat = wave * 52;
    return {
      target: { x: x(at), y: y(at), z: z(at) },
      turn: turn(at),
      tilt: tilt(at),
      scale: Math.exp(zoom(at)),
      x: screenX(at) + Math.sin(beat * 0.83) * force * 0.7,
      y: screenY(at) + Math.sin(beat) * force,
    };
  };
}

const FOV = 30;
const HALF = Math.tan(MathUtils.degToRad(FOV / 2));

export const createCamera = () => new PerspectiveCamera(FOV, 1, 0.1, 100);

/**
 * Place la caméra pour un cadrage. Le point visé peut tomber n'importe où à
 * l'écran : c'est l'objectif qui se décale, pas le regard. Un objet centré dans
 * sa zone n'est donc jamais déformé.
 */
export function applyShot(
  camera: PerspectiveCamera,
  shot: Shot,
  { width, height }: Pick<Layout, "width" | "height">
) {
  const distance = height / (2 * HALF * shot.scale);
  const flat = Math.cos(shot.tilt) * distance;
  camera.position.set(
    shot.target.x + Math.sin(shot.turn) * flat,
    shot.target.y + Math.sin(shot.tilt) * distance,
    shot.target.z + Math.cos(shot.turn) * flat
  );
  camera.lookAt(shot.target.x, shot.target.y, shot.target.z);
  camera.aspect = width / height;
  camera.near = distance * 0.12;
  camera.far = distance * 2 + 40;
  camera.updateProjectionMatrix();
  const lens = camera.projectionMatrix.elements;
  lens[8] = 1 - (2 * shot.x) / width;
  lens[9] = (2 * shot.y) / height - 1;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  camera.updateMatrixWorld();
}
