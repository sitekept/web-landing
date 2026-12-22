import {
  BufferAttribute,
  Color,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  ShaderMaterial,
  Vector3,
} from "three";
import { MARINE, NEON } from "../sphere/palette";
import { GLOW_BLENDING } from "./strand";

/**
 * Les liens lumineux : des fils courbes tirés d'un point à un autre, qui
 * poussent depuis leur départ. Tous tiennent en un seul appel de dessin. Même
 * lumière que le fil principal, en plus fin.
 */
const VERTEX = /* glsl */ `
  uniform vec3 uFrom[COUNT];
  uniform vec3 uBend[COUNT];
  uniform vec3 uTo[COUNT];
  uniform float uGrow[COUNT];
  uniform float uShow[COUNT];
  uniform float uPulse[COUNT];
  uniform float uWidth;
  uniform float uTime;
  uniform vec3 uBlue;
  uniform vec3 uViolet;

  attribute vec3 aSpan;

  varying vec2 vAt;
  varying vec2 vA;
  varying vec2 vB;
  varying vec2 vRadiusA;
  varying vec2 vRadiusB;
  varying vec3 vLightA;
  varying vec3 vLightB;
  varying float vShow;

  vec3 pointAt(int link, float t) {
    vec3 a = mix(uFrom[link], uBend[link], t);
    vec3 b = mix(uBend[link], uTo[link], t);
    return mix(a, b, t);
  }

  vec3 endAt(int link, float t, out vec2 radii, out vec3 light) {
    vec4 view = modelViewMatrix * vec4(pointAt(link, t), 1.0);
    float away = -view.z;
    // Des paquets d'énergie filent vers l'arrivée.
    float wave = 0.5 + 0.5 * sin(6.2831853 * (t * 1.4 - uTime * 0.45 + float(link) * 0.37));
    float energy = wave * wave * wave;
    // La décharge : une boule de lumière lancée par l'onde de choc.
    float from = (t - uPulse[link]) * (t > uPulse[link] ? 9.0 : 3.2);
    energy += 2.4 * exp(-from * from);
    radii = vec2(0.14 * (1.0 + 0.5 * energy), 1.0 + 0.3 * energy) * uWidth / away;
    light = mix(uBlue, uViolet, 0.5 - 0.5 * cos(6.2831853 * (t * 0.8 + float(link) * 0.21)))
      * (0.75 + 0.6 * energy);
    return vec3(view.xy / away, away);
  }

  void main() {
    int link = int(aSpan.z + 0.5);
    float grow = uGrow[link];
    vShow = uShow[link];
    vec3 a = endAt(link, min(aSpan.x, grow), vRadiusA, vLightA);
    vec3 b = endAt(link, min(aSpan.y, grow), vRadiusB, vLightB);
    vec2 along = b.xy - a.xy;
    float size = length(along);
    vec2 dir = size > 1e-6 ? along / size : vec2(1.0, 0.0);
    float reach = max(vRadiusA.x + vRadiusA.y, vRadiusB.x + vRadiusB.y);
    vA = a.xy;
    vB = b.xy;
    // Aux deux bouts du lien, la lueur s'arrondit ; ailleurs, elle se recouvre.
    bool tip = position.x < 0.0 ? aSpan.x <= 0.0 : aSpan.y >= grow;
    vAt = mix(a.xy, b.xy, position.x * 0.5 + 0.5)
      + dir * position.x * reach * (tip ? 1.0 : 0.25)
      + vec2(-dir.y, dir.x) * position.y * reach;
    float away = 0.5 * (a.z + b.z);
    gl_Position = projectionMatrix * vec4(vAt * away, -away, 1.0);
    if (aSpan.x >= grow || vShow <= 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform vec3 uBackdrop;
  uniform vec3 uCore;
  uniform float uGain;

  varying vec2 vAt;
  varying vec2 vA;
  varying vec2 vB;
  varying vec2 vRadiusA;
  varying vec2 vRadiusB;
  varying vec3 vLightA;
  varying vec3 vLightB;
  varying float vShow;

  void main() {
    vec2 along = vB - vA;
    float h = clamp(dot(vAt - vA, along) / max(dot(along, along), 1e-12), 0.0, 1.0);
    float away = length(vAt - vA - along * h);
    vec2 radii = mix(vRadiusA, vRadiusB, h);
    float fade = 1.0 - clamp((away - radii.x) / max(radii.y, 1e-6), 0.0, 1.0);
    vec3 neon = mix(vLightA, vLightB, h) * uGain;
    vec3 glow = vec3(mix(0.6, 1.0, fade), mix(0.15, 1.0, fade * fade), 1.0)
      * (pow(fade, 5.0) * 0.5 + fade * fade * 0.2);
    float soft = fwidth(away) * 0.75;
    float core = smoothstep(radii.x + soft, radii.x - soft, away);
    vec3 light = neon * glow + uBackdrop * smoothstep(0.0, 0.35, fade);
    light = mix(light, mix(neon, uCore * uGain, 0.6), core);
    // Mélange au maximum : assombrir, c'est effacer.
    gl_FragColor = vec4(min(light, 1.0) * vShow, 1.0);
    #include <colorspace_fragment>
  }
`;

const SEGMENTS = 36;

/** Largeur de la lueur d'un lien, en unités de scène. */
export const LINK_WIDTH = 0.075;

export interface Links {
  object: Mesh;
  /**
   * Place un lien. `grow` : part déjà tirée, de 0 à 1. `show` : sa présence,
   * de 0 (effacé) à 1.
   */
  set(index: number, from: Vector3, bend: Vector3, to: Vector3, grow: number, show?: number): void;
  /** Ce que la sonde lit : bouts et présence de chaque lien. */
  readonly state: { from: Vector3[]; to: Vector3[]; grow: number[]; show: number[] };
  /** Décharge lancée le long d'un lien : sa place, de 0 à 1. Au-delà : rien. */
  setPulse(index: number, along: number): void;
  setTime(time: number): void;
  setGain(gain: number): void;
  dispose(): void;
}

export function createLinks(count: number, width: number): Links {
  const points = () => Array.from({ length: count }, () => new Vector3());
  const uniforms = {
    uFrom: { value: points() },
    uBend: { value: points() },
    uTo: { value: points() },
    uGrow: { value: new Array<number>(count).fill(0) },
    uShow: { value: new Array<number>(count).fill(1) },
    uPulse: { value: new Array<number>(count).fill(9) },
    uWidth: { value: width },
    uTime: { value: 0 },
    uGain: { value: 1 },
    uBlue: { value: new Color(NEON.bleu) },
    uViolet: { value: new Color(NEON.violet) },
    uCore: { value: new Color(NEON.coeur) },
    uBackdrop: { value: new Color(MARINE.marine) },
  };
  const material = new ShaderMaterial({
    name: "liens",
    defines: { COUNT: count },
    uniforms,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    ...GLOW_BLENDING,
  });

  const spans = new Float32Array(count * SEGMENTS * 3);
  for (let link = 0, i = 0; link < count; link++)
    for (let k = 0; k < SEGMENTS; k++, i += 3)
      spans.set([k / SEGMENTS, (k + 1) / SEGMENTS, link], i);
  const geometry = new InstancedBufferGeometry();
  geometry.setIndex([0, 1, 2, 2, 1, 3]);
  geometry.setAttribute(
    "position",
    new BufferAttribute(
      new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]),
      3
    )
  );
  geometry.setAttribute("aSpan", new InstancedBufferAttribute(spans, 3));
  geometry.instanceCount = count * SEGMENTS;

  const object = new Mesh(geometry, material);
  object.name = "liens";
  object.renderOrder = 2;
  object.frustumCulled = false;

  return {
    object,
    set(index, from, bend, to, grow, show = 1) {
      uniforms.uFrom.value[index].copy(from);
      uniforms.uBend.value[index].copy(bend);
      uniforms.uTo.value[index].copy(to);
      uniforms.uGrow.value[index] = grow;
      uniforms.uShow.value[index] = show;
    },
    state: {
      from: uniforms.uFrom.value,
      to: uniforms.uTo.value,
      grow: uniforms.uGrow.value,
      show: uniforms.uShow.value,
    },
    setPulse(index, along) {
      uniforms.uPulse.value[index] = along;
    },
    setTime(time) {
      uniforms.uTime.value = time;
    },
    setGain(gain) {
      uniforms.uGain.value = gain;
    },
    dispose() {
      geometry.dispose();
      material.dispose();
    },
  };
}
