import {
  BufferAttribute,
  BufferGeometry,
  Color,
  CustomBlending,
  Group,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  MaxEquation,
  Mesh,
  ShaderMaterial,
  Vector3,
  Vector4,
} from "three";
import { MARINE, NEON } from "../sphere/palette";
import type { Route, RouteSamples } from "./route";
import type { Quality } from "./types";

/**
 * Le fil lumineux : le S du logo, puis la route qui relie les scènes. Une seule
 * géométrie fixe, posée sur le chemin ; le shader n'en montre que la partie
 * comprise entre la queue et la tête.
 *
 * Même recette que le fil de la sphère (`sphere/thread.ts`, `sphere/halo.ts`) :
 * cœur presque blanc, bords néon, halo combiné par maximum. Les deux se
 * raccordent donc sans couture.
 */
const COMMON = /* glsl */ `
  #define TAU 6.28318530718
  #define THREAD_RADIUS 0.021

  uniform float uTail;
  uniform float uHead;
  uniform float uLogoLength;
  uniform float uThin;
  uniform float uTime;
  uniform float uHeadSize;
  uniform vec3 uHook;
  uniform float uHooked;
  uniform vec4 uBall;
  uniform float uGlass;
  uniform vec3 uBlue;
  uniform vec3 uViolet;

  float onRoute(float s) {
    return step(uLogoLength + 1e-4, s);
  }

  // Les deux bouts s'affinent en pointe. Au repos, la tête est au pied du S :
  // celui-ci garde sa coupe oblique. Accroché à la pelote, le fil la continue.
  float aliveAt(float s) {
    float tail = clamp((s - uTail) / 0.5, 0.0, 1.0);
    float head = mix(1.0, clamp((uHead - s) / 0.1 + uHooked, 0.0, 1.0), onRoute(s));
    return sqrt(tail * head);
  }

  // 1 : le trait plein du logo. 0 : le fil. L'amincissement part du pied et
  // remonte, comme si on tirait sur le fil.
  float shapeAt(float s) {
    float away = 1.0 - clamp(s / uLogoLength, 0.0, 1.0);
    return (1.0 - smoothstep(0.0, 1.0, (uThin * 1.7 - away) / 0.7)) * (1.0 - onRoute(s));
  }

  // Des paquets d'énergie qui filent vers la tête.
  float energyAt(float s) {
    float wave = 0.5 + 0.5 * sin(TAU * (s * 0.16 - uTime * 0.2));
    return wave * wave * wave * wave;
  }

  float radiusAt(float s) {
    float size = mix(uHeadSize, 1.0, smoothstep(0.2, 1.8, uHead - s));
    return THREAD_RADIUS * aliveAt(s) * size * (1.0 + 0.3 * energyAt(s));
  }

  // Près de la sphère, le fil rejoint le bout de la pelote.
  vec3 placeAt(vec3 at, float s) {
    return at + uHook * smoothstep(1.1, 0.0, uHead - s) * onRoute(s);
  }

  // Dans le verre, le fil s'efface : on n'y voit plus que la pelote.
  float outsideAt(vec3 place) {
    float away = distance(place, uBall.xyz) / uBall.w;
    return mix(1.0, smoothstep(0.45, 0.98, away), uGlass);
  }

  // Au cœur de la pelote, le fil passe derrière : il s'y assombrit comme elle.
  float lightAt(float s) {
    return mix(1.0, 0.45, uHooked * smoothstep(1.0, 0.1, uHead - s) * onRoute(s));
  }

  vec3 neonAt(float u) {
    float k = 0.5 - 0.5 * cos(TAU * (u * 2.5 + 0.12));
    float tint = max(smoothstep(0.15, 0.85, k), smoothstep(0.09, 0.02, u));
    return mix(uBlue, uViolet, tint);
  }
`;

const CORE_VERTEX = /* glsl */ `
  ${COMMON}
  #define LOGO_DEPTH 0.05

  attribute vec3 aSide;
  attribute vec3 aUp;
  attribute vec2 aRing;
  attribute vec2 aHalf;
  attribute vec3 aLogo;
  attribute vec2 aAlong;

  centroid varying vec3 vNormalView;
  varying vec3 vTangentView;
  varying vec3 vView;
  varying vec3 vLogo;
  varying float vU;
  varying float vShape;
  varying float vEnergy;
  varying float vLight;
  varying vec2 vRing;

  void main() {
    float s = aAlong.x;
    vec3 place = placeAt(position, s);
    float radius = radiusAt(s) * outsideAt(place);
    float shape = shapeAt(s);
    float alive = aliveAt(s);
    float halfWidth = length(aHalf);
    vec3 halfDir = halfWidth > 1e-5 ? vec3(aHalf / halfWidth, 0.0) : aSide;

    vec3 thread = (aSide * aRing.x + aUp * aRing.y) * radius;
    vec3 logo = halfDir * aRing.x * halfWidth * alive
      + vec3(0.0, 0.0, aRing.y * LOGO_DEPTH * smoothstep(0.0, 0.12, halfWidth));
    vec3 offset = mix(thread, logo, shape);

    vec4 view = modelViewMatrix * vec4(place + offset, 1.0);
    vNormalView = mat3(modelViewMatrix) * offset;
    vTangentView = mat3(modelViewMatrix) * cross(aSide, aUp);
    vView = view.xyz;
    vU = aAlong.y;
    vLogo = aLogo;
    vShape = shape;
    vEnergy = energyAt(s);
    vLight = lightAt(s);
    float width = mix(radius, halfWidth * alive, shape);
    vRing = vec2(aRing.x * width, width);
    gl_Position = projectionMatrix * view;
  }
`;

const CORE_FRAGMENT = /* glsl */ `
  ${COMMON}
  uniform vec3 uCore;

  centroid varying vec3 vNormalView;
  varying vec3 vTangentView;
  varying vec3 vView;
  varying vec3 vLogo;
  varying float vU;
  varying float vShape;
  varying float vEnergy;
  varying float vLight;
  varying vec2 vRing;

  void main() {
    vec3 tangent = normalize(vTangentView);
    vec3 toEye = -normalize(vView);
    vec3 across = toEye - tangent * dot(toEye, tangent);
    float facing = clamp(dot(normalize(vNormalView), across / max(length(across), 0.12)), 0.0, 1.0);

    vec3 neon = neonAt(vU);
    float hot = smoothstep(0.72, 1.0, facing) * (0.8 + 0.4 * vEnergy) * vLight * vLight;
    vec3 thread = mix(neon * (1.15 + 0.3 * vEnergy) * vLight, uCore, clamp(hot, 0.0, 1.0));

    // À plat : le dégradé du logo, avec un liseré clair le long des rives.
    float toEdge = vRing.y - abs(vRing.x);
    float rim = 1.0 - smoothstep(0.0, 0.028, toEdge);
    vec3 logo = mix(vLogo, mix(neon, uCore, 0.45), rim * 0.85);

    gl_FragColor = vec4(mix(thread, logo, smoothstep(0.0, 0.5, vShape)), 1.0);
    #include <colorspace_fragment>
  }
`;

const HALO_VERTEX = /* glsl */ `
  ${COMMON}
  #define HALO_RADIUS 0.12
  #define LOGO_HALO 0.15

  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute vec3 aBefore;
  attribute vec3 aAfter;
  attribute vec4 aHalves;
  attribute vec4 aAlong;
  attribute float aBank;
  attribute vec3 aLogoA;
  attribute vec3 aLogoB;

  varying vec2 vAt;
  varying vec2 vA;
  varying vec2 vB;
  varying vec2 vRadiusA;
  varying vec2 vRadiusB;
  varying vec3 vLightA;
  varying vec3 vLightB;

  vec3 endAt(vec3 at, vec2 halfSide, float s, float u, vec3 logoColor, out vec2 radii, out vec3 light) {
    float shape = shapeAt(s);
    float alive = aliveAt(s);
    vec3 place = placeAt(at, s);
    float seen = outsideAt(place);
    place.xy += halfSide * aBank * shape * alive;
    vec4 view = modelViewMatrix * vec4(place, 1.0);
    float away = -view.z;
    float core = radiusAt(s) * seen;
    float size = mix(uHeadSize, 1.0, smoothstep(0.2, 1.8, uHead - s));
    float energy = energyAt(s);
    radii = vec2(
      core * (1.0 - shape),
      mix(HALO_RADIUS * size * seen * (1.0 + 0.25 * energy), LOGO_HALO, shape) * alive
    ) / away;
    vec3 neon = neonAt(u);
    light = mix(neon * (0.9 + 0.5 * energy) * lightAt(s), mix(neon, logoColor, 0.2), shape);
    return vec3(view.xy / away, away);
  }

  // Juste de quoi couvrir l'angle fait avec le segment voisin.
  float overlapAt(vec2 end, vec2 dir) {
    float s = position.x < 0.0 ? aAlong.x : aAlong.y;
    float near = min(s - uTail, uHead - s);
    if (near < 0.8 || s < 0.05 || abs(s - uLogoLength) < 0.1) return 1.0;
    vec3 to = (modelViewMatrix * vec4(position.x < 0.0 ? aBefore : aAfter, 1.0)).xyz;
    vec3 from = (modelViewMatrix * vec4(position.x < 0.0 ? aFrom : aTo, 1.0)).xyz;
    vec2 turned = (to.xy / -to.z - from.xy / -from.z) * position.x;
    float size = length(turned);
    float bend = size > 1e-6 ? dot(turned / size, dir) : 0.0;
    // Sur les rives du S, la courbure change avec la largeur : marge en plus.
    return min(sqrt(max(1.0 - bend, 0.0) / max(1.0 + bend, 1e-3)) + mix(0.15, 0.4, shapeAt(s)), 1.0);
  }

  void main() {
    vec3 a = endAt(aFrom, aHalves.xy, aAlong.x, aAlong.z, aLogoA, vRadiusA, vLightA);
    vec3 b = endAt(aTo, aHalves.zw, aAlong.y, aAlong.w, aLogoB, vRadiusB, vLightB);

    vec2 along = b.xy - a.xy;
    float size = length(along);
    vec2 dir = size > 1e-6 ? along / size : vec2(1.0, 0.0);
    float reach = max(vRadiusA.x + vRadiusA.y, vRadiusB.x + vRadiusB.y);
    vA = a.xy;
    vB = b.xy;
    vAt = mix(a.xy, b.xy, position.x * 0.5 + 0.5)
      + dir * position.x * reach * overlapAt(position.x < 0.0 ? a.xy : b.xy, dir)
      + vec2(-dir.y, dir.x) * position.y * reach;
    float away = 0.5 * (a.z + b.z);
    gl_Position = projectionMatrix * vec4(vAt * away, -away, 1.0);

    // Hors de la partie visible, ou deuxième rive d'un fil déjà aminci.
    bool gone = aAlong.y <= uTail || (aAlong.x >= uHead && aAlong.x > uLogoLength - 1e-4);
    if (gone || (aBank > 0.0 && shapeAt(aAlong.x) + shapeAt(aAlong.y) == 0.0))
      gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }
`;

/** Lueur autour d'un segment, partagée avec les liens (`links.ts`). */
const GLOW_FRAGMENT = /* glsl */ `
  uniform vec3 uBackdrop;

  varying vec2 vAt;
  varying vec2 vA;
  varying vec2 vB;
  varying vec2 vRadiusA;
  varying vec2 vRadiusB;
  varying vec3 vLightA;
  varying vec3 vLightB;

  void main() {
    vec2 along = vB - vA;
    float h = clamp(dot(vAt - vA, along) / max(dot(along, along), 1e-12), 0.0, 1.0);
    float away = length(vAt - vA - along * h);
    vec2 radii = mix(vRadiusA, vRadiusB, h);
    float x = clamp((away - radii.x) / max(radii.y, 1e-6), 0.0, 1.0);
    float fade = 1.0 - x;
    float tight = fade * fade * fade * fade * fade;
    vec3 glow = vec3(mix(0.6, 1.0, fade), mix(0.15, 1.0, fade * fade), 1.0)
      * (tight * 0.5 + fade * fade * 0.2);
    vec3 light = mix(vLightA, vLightB, h) * glow + uBackdrop * smoothstep(0.0, 0.35, fade);
    gl_FragColor = vec4(min(light, 1.0), 1.0);
    #include <colorspace_fragment>
  }
`;

/** Réglages de mélange d'un halo : le plus lumineux l'emporte. */
export const GLOW_BLENDING = {
  blending: CustomBlending,
  blendEquation: MaxEquation,
  depthWrite: false,
  toneMapped: false,
} as const;

function buildCore(samples: RouteSamples, sides: number): BufferGeometry {
  const { count } = samples;
  const ring = sides + 1;
  const total = count * ring;
  const spread = (source: Float32Array, size: number) => {
    const target = new Float32Array(total * size);
    for (let i = 0; i < count; i++) {
      const item = source.subarray(i * size, (i + 1) * size);
      for (let j = 0; j < ring; j++) target.set(item, (i * ring + j) * size);
    }
    return new BufferAttribute(target, size);
  };
  const rings = new Float32Array(total * 2);
  const along = new Float32Array(total * 2);
  const index = new Uint32Array((count - 1) * sides * 6);
  for (let i = 0, v = 0, k = 0; i < count; i++)
    for (let j = 0; j < ring; j++, v++) {
      const angle = (j / sides) * Math.PI * 2;
      rings.set([Math.cos(angle), Math.sin(angle)], v * 2);
      along.set([samples.lengths[i], samples.params[i]], v * 2);
      if (i === count - 1 || j === sides) continue;
      index.set([v, v + 1, v + ring, v + ring, v + 1, v + ring + 1], k);
      k += 6;
    }

  const geometry = new BufferGeometry();
  geometry.setIndex(new BufferAttribute(index, 1));
  geometry.setAttribute("position", spread(samples.positions, 3));
  geometry.setAttribute("aSide", spread(samples.sides, 3));
  geometry.setAttribute("aUp", spread(samples.ups, 3));
  geometry.setAttribute("aHalf", spread(samples.halves, 2));
  geometry.setAttribute("aLogo", spread(samples.logoColors, 3));
  geometry.setAttribute("aRing", new BufferAttribute(rings, 2));
  geometry.setAttribute("aAlong", new BufferAttribute(along, 2));
  return geometry;
}

/** Carré que chaque segment étire autour de lui. */
function buildQuad(): InstancedBufferGeometry {
  const geometry = new InstancedBufferGeometry();
  geometry.setIndex([0, 1, 2, 2, 1, 3]);
  geometry.setAttribute(
    "position",
    new BufferAttribute(
      new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]),
      3
    )
  );
  return geometry;
}

function buildHalo(samples: RouteSamples): InstancedBufferGeometry {
  const { count, logoCount, positions, halves, lengths, params, logoColors } =
    samples;
  // Un échantillon sur deux suffit au halo.
  const picks: number[] = [];
  for (let i = 0; i < logoCount - 1; i += 2) picks.push(i);
  for (let i = logoCount - 1; i < count; i += 2) picks.push(i);
  if (picks[picks.length - 1] !== count - 1) picks.push(count - 1);

  const items: { segment: number; bank: number }[] = [];
  for (let segment = 0; segment < picks.length - 1; segment++) {
    items.push({ segment, bank: -1 });
    if (picks[segment] < logoCount - 1) items.push({ segment, bank: 1 });
  }

  const geometry = buildQuad();
  geometry.instanceCount = items.length;
  const add = (
    name: string,
    size: number,
    read: (segment: number, bank: number) => ArrayLike<number>
  ) => {
    const array = new Float32Array(items.length * size);
    items.forEach(({ segment, bank }, i) =>
      array.set(read(segment, bank), i * size)
    );
    geometry.setAttribute(name, new InstancedBufferAttribute(array, size));
  };
  const pick = (k: number) =>
    picks[Math.min(Math.max(k, 0), picks.length - 1)];
  const at = (array: Float32Array, size: number, k: number) =>
    array.subarray(pick(k) * size, (pick(k) + 1) * size);

  add("aFrom", 3, (k) => at(positions, 3, k));
  add("aTo", 3, (k) => at(positions, 3, k + 1));
  add("aBefore", 3, (k) => at(positions, 3, k - 1));
  add("aAfter", 3, (k) => at(positions, 3, k + 2));
  add("aHalves", 4, (k) => [...at(halves, 2, k), ...at(halves, 2, k + 1)]);
  add("aAlong", 4, (k) => [
    lengths[pick(k)],
    lengths[pick(k + 1)],
    params[pick(k)],
    params[pick(k + 1)],
  ]);
  add("aBank", 1, (_, bank) => [bank]);
  add("aLogoA", 3, (k) => at(logoColors, 3, k));
  add("aLogoB", 3, (k) => at(logoColors, 3, k + 1));
  return geometry;
}

export interface StrandState {
  /** Partie visible du chemin, en longueur de fil depuis la pointe du S. */
  tail: number;
  head: number;
  /** 0 : trait plein du logo. 1 : fil. */
  thin: number;
  time: number;
  /** Échelle de la sphère au bout du fil : il s'affine pour y entrer. */
  headSize: number;
  /** Décalage du dernier point, vers le bout de la pelote. */
  hook: Vector3;
  /** 1 : le fil est accroché à la pelote. */
  hooked: number;
  /** La sphère, et la présence de son verre. */
  ball: { center: Vector3; radius: number; glass: number };
}

export interface Strand {
  object: Group;
  set(state: StrandState): void;
  /** Change de chemin (passage portrait, paysage). */
  setRoute(route: Route): void;
  dispose(): void;
}

export function createStrand(route: Route, quality: Quality): Strand {
  const sides = quality === "high" ? 12 : 8;
  const uniforms = {
    uTail: { value: -1 },
    uHead: { value: route.logoLength },
    uLogoLength: { value: route.logoLength },
    uThin: { value: 0 },
    uTime: { value: 0 },
    uHeadSize: { value: 1 },
    uHook: { value: new Vector3() },
    uHooked: { value: 0 },
    uBall: { value: new Vector4(0, 0, 0, 1) },
    uGlass: { value: 0 },
    uBlue: { value: new Color(NEON.bleu) },
    uViolet: { value: new Color(NEON.violet) },
    uCore: { value: new Color(NEON.coeur) },
    uBackdrop: { value: new Color(MARINE.marine) },
  };
  const coreMaterial = new ShaderMaterial({
    name: "route-coeur",
    uniforms,
    vertexShader: CORE_VERTEX,
    fragmentShader: CORE_FRAGMENT,
    toneMapped: false,
  });
  const haloMaterial = new ShaderMaterial({
    name: "route-halo",
    uniforms,
    vertexShader: HALO_VERTEX,
    fragmentShader: GLOW_FRAGMENT,
    ...GLOW_BLENDING,
  });

  const core = new Mesh(buildCore(route.samples, sides), coreMaterial);
  const halo = new Mesh(buildHalo(route.samples), haloMaterial);
  core.renderOrder = 1;
  halo.renderOrder = 2;
  // La partie visible est choisie dans le shader : pas de tri ici.
  core.frustumCulled = false;
  halo.frustumCulled = false;

  const object = new Group();
  object.name = "fil";
  object.add(core, halo);

  return {
    object,
    set({ tail, head, thin, time, headSize, hook, hooked, ball }) {
      uniforms.uTail.value = tail;
      uniforms.uHead.value = head;
      uniforms.uThin.value = thin;
      uniforms.uTime.value = time;
      uniforms.uHeadSize.value = headSize;
      uniforms.uHook.value.copy(hook);
      uniforms.uHooked.value = hooked;
      const { center, radius, glass } = ball;
      uniforms.uBall.value.set(center.x, center.y, center.z, radius);
      uniforms.uGlass.value = glass;
      object.visible = head > tail;
    },
    setRoute(next) {
      core.geometry.dispose();
      halo.geometry.dispose();
      core.geometry = buildCore(next.samples, sides);
      halo.geometry = buildHalo(next.samples);
      uniforms.uLogoLength.value = next.logoLength;
    },
    dispose() {
      object.removeFromParent();
      core.geometry.dispose();
      halo.geometry.dispose();
      coreMaterial.dispose();
      haloMaterial.dispose();
    },
  };
}
