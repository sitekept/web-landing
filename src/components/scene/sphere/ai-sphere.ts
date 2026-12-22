import {
  Color,
  Group,
  MathUtils,
  Vector4,
  type PerspectiveCamera,
  type WebGLRenderer,
} from "three";
import { createInnerGlow, type Backdrop } from "./backdrop";
import { createGlass } from "./glass";
import { createHalo } from "./halo";
import { MARINE, NEON, VERRE } from "./palette";
import { createThread } from "./thread";
import { createThreadPass } from "./thread-pass";

export type SphereQuality = "high" | "low";

export interface AiSphere {
  /** À ajouter à la scène. Sphère de rayon 1, centrée sur l'origine. */
  readonly object: Group;
  readonly quality: SphereQuality;
  /** Intensité de la parole : 0 au repos, 1 à pleine voix. */
  setTalking(amount: number): void;
  /** 0 : fil enroulé dans la sphère. 1 : S du logo, à plat, face à +Z. */
  setMorph(amount: number): void;
  /** Place la sphère à un instant absolu, en secondes. */
  update(time: number): void;
  /** À appeler après `update`, juste avant de dessiner la scène. */
  prepare(renderer: WebGLRenderer, camera: PerspectiveCamera): void;
  dispose(): void;
}

// Fil : [segments, côtés], avec un nombre pair de côtés, sinon un bord du S n’a
// pas de sommet et perd son liseré. C'est le nombre de côtés qui fait la rondeur
// des bouts de boucle : là, le fil file vers l'œil et montre sa section.
const DETAIL = {
  high: { core: [1700, 16], halo: 720, refract: true },
  low: { core: [1380, 10], halo: 560, refract: false },
} as const;

/** Vitesse de rotation au repos : un tour en 40 secondes. */
const SPIN = (Math.PI * 2) / 40;

/**
 * Amplitude de la rotation. La sphère se tourne lentement d'un côté, puis de
 * l'autre, au lieu de faire des tours : elle n'est jamais loin de la face du S,
 * et n'a pas à compter ses tours pour y revenir.
 */
const SWAY = 1.4;

/** Cadre du verre à l'écran, en rayons : le halo déborde un peu au morph. */
const REACH = { high: 1.06, low: 1.005 } as const;

/**
 * Enveloppe d'une voix : des syllabes irrégulières, jamais un battement de
 * métronome. Composantes sous 3 Hz, pour ne jamais produire de flash rapide.
 */
function voiceAt(time: number): number {
  const syllables =
    0.5 + 0.5 * Math.sin(time * 11.3 + Math.sin(time * 2.1) * 1.4);
  const words = 0.5 + 0.5 * Math.sin(time * 4.7 + 0.8 + Math.sin(time * 1.3));
  const phrase = 0.5 + 0.5 * Math.sin(time * 1.15 + 0.4);
  return (
    (0.25 + 0.75 * words) * (0.35 + 0.65 * syllables) * (0.6 + 0.4 * phrase)
  );
}

/** Bords d'une sphère vue en perspective, sur un axe de l'écran. */
function spanOf(side: number, ahead: number, radius: number) {
  const middle = Math.atan2(side, ahead);
  const half = Math.asin(Math.min(radius / Math.hypot(side, ahead), 0.99));
  return [Math.tan(middle - half), Math.tan(middle + half)] as const;
}

/**
 * La sphère IA : une bulle de verre et, dedans, un fil lumineux enroulé. Le
 * même fil se déroule pour dessiner le S du logo. Tout le mouvement est calculé
 * dans les shaders ; `update` ne fait qu'écrire quelques nombres, et l'image ne
 * dépend que de (temps, parole, morph) : elle est reproductible.
 */
export function createAiSphere({
  quality,
  backdrop,
}: {
  quality: SphereQuality;
  backdrop: Backdrop;
}): AiSphere {
  const detail = DETAIL[quality];
  const object = new Group();
  object.name = "sphere-ia";

  // Un seul jeu de valeurs pour tous les matériaux.
  const uniforms = {
    ...backdrop.uniforms,
    uTime: { value: 0 },
    uTalk: { value: 0 },
    uVoice: { value: 0 },
    uYaw: { value: 0 },
    uUnwind: { value: 0 },
    uPress: { value: 0 },
    uFlat: { value: 0 },
    uPresence: { value: 1 },
    uPulse: { value: 0 },
    // Centre de la sphère vu de la caméra (xyz), et rayon de la lueur (w).
    uHeart: { value: new Vector4(0, 0, -1, 1) },
    // Cadre de la sphère à l'écran : gauche, bas, droite, haut, de -1 à 1.
    uFrame: { value: new Vector4(-1, -1, 1, 1) },
    uCrop: { value: new Vector4(0.5, 0.5, 0.5, 0.5) },
    uThread: { value: null },
    uShine: { value: null },
    uBackdrop: { value: new Color(MARINE.marine) },
    uDeep: { value: new Color(MARINE.bord) },
    uGlass: { value: new Color(VERRE) },
    uCore: { value: new Color(NEON.coeur) },
    uBlue: { value: new Color(NEON.bleu) },
    uViolet: { value: new Color(NEON.violet) },
  };

  const glow = createInnerGlow(uniforms);
  const thread = createThread(detail.core, uniforms);
  const halo = createHalo(detail.halo, uniforms);
  const glass = createGlass(detail.refract, uniforms);
  const pass = detail.refract
    ? createThreadPass(uniforms, thread.object, halo.object)
    : null;
  object.add(glow.object, glass.object);
  if (!pass) object.add(thread.object, halo.object);

  return {
    object,
    quality,
    setTalking(amount) {
      uniforms.uTalk.value = MathUtils.clamp(amount, 0, 1);
    },
    setMorph(amount) {
      const morph = MathUtils.clamp(amount, 0, 1);
      // Les tours se défont, l'hélice s'aplatit, puis le trait prend la forme et
      // l'épaisseur du S. Les phases se chevauchent : le mouvement ne s'arrête pas.
      uniforms.uUnwind.value = MathUtils.smootherstep(morph, 0, 0.7);
      uniforms.uPress.value = MathUtils.smoothstep(morph, 0.28, 0.56);
      uniforms.uFlat.value = MathUtils.smoothstep(morph, 0.47, 1);
      halo.setBehindLogo(uniforms.uFlat.value > 0);
      const presence = 1 - MathUtils.smoothstep(morph, 0.04, 0.4);
      glass.setPresence(presence);
      glow.object.visible = glass.object.visible;
      // Sous un verre qui dévie, c'est le verre qui montre le fil. Une fois le
      // verre effacé, le fil se dessine directement dans la scène.
      if (pass && glass.object.visible) pass.take();
      else object.add(thread.object, halo.object);
    },
    update(time) {
      const voice = voiceAt(time);
      uniforms.uTime.value = time;
      uniforms.uVoice.value = voice;
      uniforms.uPulse.value =
        uniforms.uTalk.value * (0.35 + 0.65 * voice) +
        0.06 * (0.5 + 0.5 * Math.sin(time * 0.9));

      // Fonction du temps et du morph seulement, jamais du passé : le scroll
      // peut aller et venir, l'image reste la même.
      uniforms.uYaw.value =
        SWAY * Math.sin((time * SPIN) / SWAY) * (1 - uniforms.uUnwind.value);
    },
    prepare(renderer, camera) {
      object.updateWorldMatrix(true, false);
      camera.updateWorldMatrix(true, false);
      const { elements: world } = object.matrixWorld;
      const radius = Math.hypot(world[0], world[1], world[2]);
      const heart = uniforms.uHeart.value;
      heart
        .set(world[12], world[13], world[14], 1)
        .applyMatrix4(camera.matrixWorldInverse);

      const { elements: lens } = camera.projectionMatrix;
      const [left, right] = spanOf(heart.x, -heart.z, radius * REACH[quality]);
      const [low, high] = spanOf(heart.y, -heart.z, radius * REACH[quality]);
      uniforms.uFrame.value.set(
        MathUtils.clamp(left * lens[0] - lens[8], -1, 1),
        MathUtils.clamp(low * lens[5] - lens[9], -1, 1),
        MathUtils.clamp(right * lens[0] - lens[8], -1, 1),
        MathUtils.clamp(high * lens[5] - lens[9], -1, 1)
      );
      heart.w = 1.5 * radius;

      if (pass && glass.object.visible)
        pass.render(renderer, camera, object.matrixWorld);
    },
    dispose() {
      object.removeFromParent();
      object.clear();
      pass?.dispose();
      glow.dispose();
      thread.dispose();
      halo.dispose();
      glass.dispose();
    },
  };
}
