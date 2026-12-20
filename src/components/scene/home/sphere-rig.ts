import {
  Mesh,
  type BufferGeometry,
  type InstancedBufferGeometry,
  type ShaderMaterial,
  type Vector3,
} from "three";
import { createAiSphere, type AiSphere } from "../sphere";
import type { Backdrop } from "../sphere/backdrop";
import type { Quality } from "./types";

export interface SphereState {
  position: Vector3;
  scale: number;
  /** Angle de la caméra : la sphère garde toujours la même face vers nous. */
  turn: number;
  time: number;
  /** Part de la pelote déjà enroulée, de 0 à 1. */
  wound?: number;
  /** Présence du verre, de 0 à 1. */
  glass?: number;
  /** Intensité de la parole, de 0 à 1. */
  talk?: number;
  /** 0 : pelote. 1 : S du logo. */
  morph?: number;
  /** Un objet opaque passe devant : il doit cacher aussi la lueur. */
  masked?: boolean;
}

export interface SphereRig {
  readonly object: AiSphere["object"];
  readonly prepare: AiSphere["prepare"];
  set(state: SphereState): void;
  /** Du centre de la sphère au bout de la pelote, là où le fil s'accroche. */
  hook(target: Vector3): Vector3;
  dispose(): void;
}

/** Le verre garde un soupçon de présence : c'est lui qui montre le fil. */
const FAINT = 0.002;
/** Le bout de la pelote ; mêmes valeurs que `coilAt` dans `sphere/coil.ts`. */
const COIL_TIP = { radius: 0.26, lean: 0.46, roll: -0.34 } as const;

/** Nombre d'anneaux du tube, lu dans la position `aU` de ses sommets. */
function countRings(geometry: BufferGeometry): number {
  const along = geometry.getAttribute("aU");
  let count = 1;
  for (let i = 1; i < along.count; i++)
    if (along.getX(i) !== along.getX(i - 1)) count++;
  return count;
}

/** La ligne de `sphere/coil.ts` qui donne l'épaisseur du fil. */
const RADIUS_LINE = "return THREAD_RADIUS * taper";

/**
 * Pendant l'enroulement, le bout de la pelote s'affine en pointe au lieu d'être
 * coupé net. Ajouté à la compilation ; si `coilAt` change, le bout reste franc.
 */
function taperTip(mesh: Mesh, tip: { value: number }) {
  const material = mesh.material as ShaderMaterial;
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uTip = tip;
    shader.vertexShader = shader.vertexShader
      .replace("uniform float uFlat;", "uniform float uFlat;\n  uniform float uTip;")
      .replace(
        RADIUS_LINE,
        `${RADIUS_LINE} * sqrt(clamp((uTip - u) / 0.014, 0.0, 1.0))`
      );
  };
}

/**
 * La sphère IA, vue par l'histoire. Ajoute ce que son API ne propose pas : la
 * pelote qui se forme tour après tour, et le verre qui naît autour. Les pièces
 * sont retrouvées par le nom de leur matériau, sans toucher à `sphere/`.
 */
export function createSphereRig(quality: Quality, backdrop: Backdrop): SphereRig {
  const sphere = createAiSphere({ quality, backdrop });
  // À plat, le fil et son halo sont des enfants directs de la sphère.
  sphere.setMorph(1);
  const pieces = new Map<string, Mesh>();
  sphere.object.traverse((child) => {
    if (child instanceof Mesh)
      pieces.set((child.material as ShaderMaterial).name, child);
  });
  const piece = (...names: string[]) => {
    const found = names.map((name) => pieces.get(name)).find(Boolean);
    if (!found) throw new Error(`Sphère : pièce « ${names[0]} » absente`);
    return found;
  };
  const core = piece("fil-coeur").geometry;
  const halo = piece("fil-halo").geometry as InstancedBufferGeometry;
  const { uniforms } = piece("verre", "verre-leger").material as ShaderMaterial;
  const inner = piece("lueur").material as ShaderMaterial;
  // `setMorph` remet le halo à son réglage d'origine à chaque image.
  const glows = [piece("fil-halo").material as ShaderMaterial, inner];
  const tip = { value: 2 };
  taperTip(piece("fil-coeur"), tip);
  taperTip(piece("fil-halo"), tip);
  const segments = countRings(core) - 1;
  const perSegment = core.index!.count / segments;
  const haloCount = halo.instanceCount;

  return {
    object: sphere.object,
    prepare: sphere.prepare,
    set({
      position,
      scale,
      turn,
      time,
      wound = 1,
      glass = 1,
      talk = 0,
      morph = 0,
      masked = false,
    }) {
      sphere.object.visible = wound > 0 && scale > 0;
      if (!sphere.object.visible) return;
      sphere.object.position.copy(position);
      sphere.object.rotation.y = turn;
      sphere.object.scale.setScalar(scale);
      sphere.setTalking(talk);
      sphere.setMorph(morph);
      sphere.update(time);
      for (const material of glows) material.depthTest ||= masked;
      if (!masked) inner.depthTest = false;
      if (glass < 1) uniforms.uPresence.value = Math.max(glass, FAINT);
      // Position du bout sur le fil ; même répartition que `logo-rails.ts`.
      const x = wound * 2 - 1;
      tip.value = wound < 1 ? 0.5 + 0.5 * x * (0.82 + 0.18 * x ** 4) : 2;
      // Des anneaux entiers du tube, et les deux rives de chaque segment.
      core.setDrawRange(0, Math.ceil(segments * wound) * perSegment);
      halo.instanceCount = Math.ceil((haloCount / 2) * wound) * 2;
    },
    hook(target) {
      const yaw = uniforms.uYaw.value as number;
      const { radius, lean, roll } = COIL_TIP;
      const x = Math.sin(yaw) * radius;
      const deep = -Math.cos(yaw) * radius;
      const y = -Math.sin(lean) * deep;
      target.set(
        Math.cos(roll) * x - Math.sin(roll) * y,
        Math.sin(roll) * x + Math.cos(roll) * y,
        Math.cos(lean) * deep
      );
      return target
        .applyEuler(sphere.object.rotation)
        .multiplyScalar(sphere.object.scale.x);
    },
    dispose: sphere.dispose,
  };
}
