import { MathUtils, PerspectiveCamera } from "three";
import { STORY_SCREENS } from "./timeline";
import { ramp, rush, track, type Key, type Triple } from "./track";
import type { Box, Layout, Orientation, Shot, ZoneName } from "./types";
import { LEVEL, behind } from "./world";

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

const { sphere: S, shop: B, ads: P, hub: H } = LEVEL;
const BACK = 180;

// prettier-ignore
const KEYS: Record<Orientation, CameraKey[]> = {
  landscape: [
    { at: 0, target: [0, 0, 0], fit: LOGO_FRAME, zone: "letter" },
    { at: 0.1, target: [0, 0, 0], fit: LOGO_FRAME, zone: "letter" },
    { at: 1.3, target: [0, S, 0], fit: [2.2, 2.2], zone: "sphere" },
    { at: 2.5, target: [0, S, 0], fit: [2.16, 2.16], zone: "sphere" },
    { at: 3.4, target: [0.76, B + 0.02, 0.2], fit: [7.4, 3.96], zone: "shop", tilt: 2 },
    { at: 4.5, target: [0.76, B + 0.02, 0.2], fit: [7.2, 3.86], zone: "shop", tilt: 2 },
    { at: 4.98, target: [0.2, B, -3.3], fit: [8.2, 4], zone: "crm", turn: 92, tilt: 5 },
    { at: 5.5, target: behind(1.42, B), fit: [8.6, 3.7], zone: "crm", turn: BACK },
    { at: 6.56, target: behind(1.42, B), fit: [8.4, 3.6], zone: "crm", turn: BACK },
    { at: 7.45, target: behind(0, P), fit: [9.5, 5.05], zone: "ads", turn: BACK },
    { at: 8.5, target: behind(0, P), fit: [9.4, 4.95], zone: "ads", turn: BACK },
    { at: 9.2, target: behind(0, H), fit: [10.9, 4.9], zone: "full", turn: BACK },
    { at: 10.1, target: behind(0, H), fit: [10.9, 4.9], zone: "full", turn: BACK },
    { at: STORY_SCREENS, target: behind(0, H), fit: [5, 5], zone: "full", turn: BACK },
  ],
  portrait: [
    { at: 0, target: [0, 0, 0], fit: LOGO_FRAME, zone: "letter" },
    { at: 0.1, target: [0, 0, 0], fit: LOGO_FRAME, zone: "letter" },
    { at: 1.3, target: [0, S, 0], fit: [2.12, 2.3], zone: "sphere" },
    { at: 2.5, target: [0, S, 0], fit: [2.08, 2.2], zone: "sphere" },
    { at: 3.4, target: [0, B - 1.95, 0.4], fit: [5.5, 7.5], zone: "shop", tilt: 2 },
    { at: 4.5, target: [0, B - 1.95, 0.4], fit: [5.4, 7.4], zone: "shop", tilt: 2 },
    { at: 4.98, target: [0.1, B + 0.3, -3.3], fit: [5.3, 5.6], zone: "crm", turn: 92, tilt: 5 },
    { at: 5.5, target: behind(0, B + 0.87), fit: [4.72, 6.5], zone: "crm", turn: BACK },
    { at: 5.85, target: behind(0, B + 0.87), fit: [4.72, 6.5], zone: "crm", turn: BACK },
    { at: 6.3, target: behind(0, B - 1.95), fit: [4.72, 6.5], zone: "crm", turn: BACK, low: true },
    { at: 6.6, target: behind(0, B - 1.95), fit: [4.72, 6.5], zone: "crm", turn: BACK, low: true },
    { at: 7.45, target: behind(0, P - 0.5), fit: [4.15, 6.75], zone: "ads", turn: BACK },
    { at: 8.5, target: behind(0, P - 0.5), fit: [4.05, 6.6], zone: "ads", turn: BACK },
    { at: 9.2, target: behind(0, H - 0.1), fit: [4.9, 9.3], zone: "full", turn: BACK },
    { at: 10.1, target: behind(0, H - 0.1), fit: [4.9, 9.3], zone: "full", turn: BACK },
    { at: STORY_SCREENS, target: behind(0, H), fit: [5, 5], zone: "full", turn: BACK },
  ],
};

/** Moment de l'onde de choc : l'image est secouée, puis se calme. */
const SHAKE = { from: 9.52, to: 9.86, pixels: 16 } as const;

export function fitScale(
  zone: Box,
  [width, height]: readonly [number, number]
): number {
  return Math.min(zone.width / width, zone.height / height);
}

export function createCameraPath(layout: Layout): (at: number) => Shot {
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

  return (at) => {
    const force =
      rush(at, SHAKE.from - 0.02, SHAKE.from, 1) *
      (1 - ramp(at, SHAKE.from, SHAKE.to)) *
      SHAKE.pixels;
    const beat = (at - SHAKE.from) * 70;
    return {
      target: { x: x(at), y: y(at), z: z(at) },
      turn: turn(at),
      tilt: tilt(at),
      scale: Math.exp(zoom(at)),
      x: screenX(at) + Math.sin(beat * 1.31) * force * 0.6,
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
  { width, height }: Layout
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
