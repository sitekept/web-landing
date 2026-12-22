import { Group, Vector3, type PerspectiveCamera, type WebGLRenderer } from "three";
import type { BannerFormat } from "@/components/site/service-banner/frames";
import { createFront, createStreaks, createVeil } from "../home/blast";
import { createSphereRig } from "../home/sphere-rig";
import { clamp01, ramp, rush, settle } from "../home/track";
import type { Quality } from "../home/types";
import { REACH, WAVE, kickOf, litBy, radiusAt, sinceHit } from "../home/wave";
import type { Backdrop } from "../sphere/backdrop";
import type { BannerFrame, Subject } from "./types";

/**
 * L'ouverture d'une page service, en secondes depuis la première image : la
 * sphère arrive, se charge, envoie son onde, puis s'efface. Une seule fois.
 */
export const OPENING = {
  enter: [0.2, 0.7],
  charge: [0.7, 1.15],
  blast: 1.18,
  /** L'élément garde sa pleine lumière, puis revient à celle du repos. */
  calm: [1.95, 2.65],
  leave: [2.0, 2.55],
  end: 2.65,
} as const;

const REACHES = REACH.landscape;

/** Lumière qui reste à l'élément quand la sphère se charge. */
const DIM = 0.5;
/** Contour des appareils : au repos, et pendant la charge. */
const REST_GLOW = 0.32;
const DARK_GLOW = 0.08;

/** Part de son rayon que la sphère garde, une fois chargée. */
const TIGHT = 0.68;
/** Derrière un appareil, elle se serre moins : elle doit dépasser de lui. */
const TIGHT_MASKED = 0.8;
/** Intensité de la parole au repos, sur la page où la sphère reste. */
const CALM_TALK = 0.35;

/** La sphère, libérée, se détend d'un coup et dépasse un peu. */
const burst = (wave: number) =>
  wave <= 0 ? 0 : 1 - Math.exp(-7 * wave) * Math.cos(11 * wave) * (1 - ramp(wave, 0.8, 1.1));

export function createOpening(quality: Quality, backdrop: Backdrop, subject: Subject) {
  const sphere = createSphereRig(quality, backdrop);
  const front = createFront(REACHES);
  const streaks = createStreaks(REACHES);
  const veil = createVeil();
  const object = new Group();
  object.add(sphere.object, front.mesh, streaks.mesh, veil.mesh);

  const hub = new Vector3();
  const place = new Vector3();
  const away = new Vector3();
  const behind = new Vector3();

  /** De la sphère à un point, à plat dans l'image : l'onde est un anneau. */
  const toward = (point: Vector3) => {
    away.subVectors(point, hub);
    return away.addScaledVector(behind, -away.dot(behind));
  };

  /** Ce que l'élément doit savoir de l'onde, à cet instant. */
  function read(open: number, format: BannerFormat, turn: number): BannerFrame {
    const size = subject.wave[format];
    const reach = REACHES * size;
    const wave = Math.min(Math.max(open - OPENING.blast, 0), WAVE.lasts);
    const charge = ramp(open, ...OPENING.charge);
    const calm = ramp(open, ...OPENING.calm);
    hub.set(...subject.sphere[format].at);
    behind.set(-Math.sin(turn), 0, -Math.cos(turn));
    return {
      format,
      time: open,
      life: ramp(open, 0.25, 2),
      turn,
      charge: charge * (1 - ramp(wave, 0, 0.3)),
      wave,
      pulse: (point) => (wave > 0 ? radiusAt(wave, reach) / toward(point).length() : 9),
      hit(point, near = 0) {
        if (wave <= 0) return { lit: 0, since: -1 };
        const since = sinceHit(wave, Math.max(toward(point).length() - near, 0), reach);
        return { lit: litBy(since), since };
      },
      light: (lit) => Math.max(1 - charge * (1 - DIM), lit),
      glow: (lit) =>
        Math.max(REST_GLOW + (DARK_GLOW - REST_GLOW) * charge, lit * (1 + (REST_GLOW - 1) * calm)),
      push(point, since) {
        const kick = kickOf(since);
        if (kick === 0) return point;
        // Juste devant la sphère, il recule sans partir de côté.
        const aside = Math.min(toward(point).length(), 1);
        return point
          .addScaledVector(away.normalize(), 0.16 * kick * aside)
          .addScaledVector(behind, 0.5 * kick);
      },
    };
  }

  return {
    object,
    read,
    update({ time: open, format, turn, charge, wave }: BannerFrame) {
      const { stays = false } = subject;
      const { radius, masked } = subject.sphere[format];
      const size = subject.wave[format];

      const least = masked ? TIGHT_MASKED : TIGHT;
      const tight = 1 - (1 - least) * ramp(open, ...OPENING.charge) * (1 - burst(wave));
      const enter = stays ? 1 : settle(open, ...OPENING.enter);
      const leave = stays ? 0 : rush(open, ...OPENING.leave, 2);
      // Elle arrive d'un peu plus haut, et repart sur place.
      place.copy(hub).setY(hub.y + 0.9 * radius * (1 - enter));
      if (stays) place.y += 0.035 * Math.sin(open * 0.8);
      const rest = stays ? CALM_TALK : 0.25;
      sphere.set({
        position: place,
        scale: radius * tight * enter * (1 - leave),
        turn,
        time: open,
        talk: rest + (1 - rest) * Math.max(charge, wave > 0 ? 1 - ramp(wave, 0.5, WAVE.lasts) : 0),
        masked,
      });

      for (const { mesh } of [front, streaks]) {
        mesh.position.copy(hub);
        mesh.rotation.y = turn;
        mesh.scale.setScalar(size);
      }
      front.mesh.visible = wave > 0 && wave < WAVE.lasts;
      front.uniforms.uRadius.value = radiusAt(wave, REACHES);
      front.uniforms.uForce.value = ramp(wave, 0, 0.03) * (1 - ramp(wave, 0.5, WAVE.lasts - 0.05));
      front.uniforms.uFlash.value =
        0.8 * ramp(wave, 0, 0.03) * (1 - clamp01((wave - 0.03) / 0.16)) ** 2;

      veil.uniforms.uForce.value = 0.55 * charge;
      veil.mesh.visible = charge > 0;

      const [from] = OPENING.charge;
      const drawn = clamp01((open - from) / (OPENING.blast - from));
      streaks.uniforms.uPhase.value = drawn;
      streaks.uniforms.uLength.value = 0.3;
      streaks.uniforms.uGain.value = 0.5;
      streaks.mesh.visible = drawn > 0 && drawn < 1;
    },
    /** À appeler juste avant de dessiner la scène. */
    prepare(renderer: WebGLRenderer, camera: PerspectiveCamera) {
      if (sphere.object.visible) sphere.prepare(renderer, camera);
    },
    dispose() {
      sphere.dispose();
      for (const { mesh, material } of [front, streaks, veil]) {
        mesh.geometry.dispose();
        material.dispose();
      }
    },
  };
}
