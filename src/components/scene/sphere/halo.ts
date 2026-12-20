import {
  BufferAttribute,
  Color,
  CustomBlending,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  MaxEquation,
  Mesh,
  ShaderMaterial,
  type IUniform,
} from "three";
import { COIL, type ThreadUniforms } from "./coil";
import { buildLogoRails } from "./logo-rails";
import { logoColorAt } from "./palette";

/**
 * Le halo du fil, sans bloom plein écran. Le fil est découpé en segments ;
 * chacun dessine un petit rectangle face à la caméra où la lueur dépend de la
 * distance au segment. Les rectangles se combinent par MAXIMUM, pas par
 * addition : en chaque point reste la lueur du segment le plus proche.
 *
 * - un virage serré ne peut ni replier le halo, ni y tracer un bord franc ;
 * - le maximum donne le même résultat en sRGB (canvas) et en linéaire (image
 *   du fil lue par le verre) : les deux qualités ont la même lumière ;
 * - les croisements ne s'additionnent pas : le violet ne vire pas au rose.
 *
 * À plat, le segment est doublé : un sur chaque rive du S.
 */
const VERTEX = /* glsl */ `
  ${COIL}
  #define HALO_RADIUS 0.12
  #define LOGO_HALO 0.15

  uniform vec3 uBlue;
  uniform vec3 uViolet;

  attribute vec4 aCenters;
  attribute vec4 aHalves;
  attribute vec4 aBefore;
  attribute vec4 aAfter;
  attribute vec2 aSpan;
  attribute float aSide;
  attribute vec3 aLogoA;
  attribute vec3 aLogoB;

  varying vec2 vAt;
  varying vec2 vA;
  varying vec2 vB;
  varying vec2 vRadiusA;
  varying vec2 vRadiusB;
  varying vec3 vLightA;
  varying vec3 vLightB;

  // Le fil à la position u ; à plat, sa rive.
  vec3 placeAt(float u, vec2 logoCenter, vec2 halfSide) {
    vec3 ignored;
    vec3 point = mix(coilAt(u, ignored), vec3(logoCenter, 0.0), uFlat);
    point.xy += halfSide * aSide * shapeAt();
    return point;
  }

  // Un bout du segment : point projeté (xy) et profondeur (z), rayons du cœur
  // et du halo, lumière émise.
  vec3 endAt(float u, vec2 logoCenter, vec2 halfSide, vec3 logoColor, out vec2 radii, out vec3 light) {
    float shape = shapeAt();
    float energy = energyAt(u);
    vec4 view = modelViewMatrix * vec4(placeAt(u, logoCenter, halfSide), 1.0);
    float scale = length(modelViewMatrix[0].xyz);
    float away = -view.z;
    float core = radiusAt(u, energy);
    float taper = core / THREAD_RADIUS;
    radii = vec2(
      core * (1.0 - shape),
      mix(HALO_RADIUS * min(taper, 1.0) * (1.0 + 0.25 * uTalk * energy), LOGO_HALO, uFlat)
    ) * scale / away;

    float depth = (view.z - modelViewMatrix[3].z) / (0.8 * scale);
    vec3 neon = neonAt(u, uBlue, uViolet);
    float breath = 1.0 + uTalk * (0.25 * uVoice + 0.8 * energy);
    light = mix(
      neon * breath * mix(0.12, 1.0, nearness(depth)),
      mix(neon, logoColor, 0.2),
      uFlat
    );
    return vec3(view.xy / away, away);
  }

  // De combien le rectangle déborde du segment, en part de sa largeur : juste de
  // quoi couvrir l'angle fait avec le voisin. Déborder partout de toute la
  // largeur recalculerait cinq fois chaque pixel.
  float overlapAt(vec2 end, vec2 dir) {
    float u = position.x < 0.0 ? aSpan.x : aSpan.y;
    // Vers les pointes, la lueur rétrécit vite d'un segment à l'autre.
    if (min(u, 1.0 - u) < 0.04 * step(1e-5, uUnwind) + 1e-5) return 1.0;
    float next = u + position.x * (aSpan.y - aSpan.x);
    vec4 logo = position.x < 0.0 ? aBefore : aAfter;
    vec3 to = (modelViewMatrix * vec4(placeAt(next, logo.xy, logo.zw), 1.0)).xyz;
    vec2 turned = (to.xy / -to.z - end) * position.x;
    float size = length(turned);
    float bend = size > 1e-6 ? dot(turned / size, dir) : 0.0;
    return min(sqrt(max(1.0 - bend, 0.0) / max(1.0 + bend, 1e-3)) + 0.12, 1.0);
  }

  void main() {
    vec3 a = endAt(aSpan.x, aCenters.xy, aHalves.xy, aLogoA, vRadiusA, vLightA);
    vec3 b = endAt(aSpan.y, aCenters.zw, aHalves.zw, aLogoB, vRadiusB, vLightB);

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

    // Tant que le trait n'a pas d'épaisseur, les deux rives se confondent.
    if (uFlat == 0.0 && aSide > 0.0) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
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

    // 0 au bord du cœur, 1 à la fin du halo. La lueur ne fait que décroître
    // avec la distance : c'est ce qui rend le maximum sans couture. Sur le fil
    // lui-même elle reste plus faible que le cœur, donc invisible.
    float x = clamp((away - radii.x) / max(radii.y, 1e-6), 0.0, 1.0);
    float fade = 1.0 - x;
    float tight = fade * fade * fade * fade * fade;
    // Au loin la lueur bleuit : un cyan qui s'éteint sur du marine ferait vert.
    vec3 glow = vec3(mix(0.6, 1.0, fade), mix(0.15, 1.0, fade * fade), 1.0)
      * (tight * 0.5 + fade * fade * 0.2);

    vec3 light = mix(vLightA, vLightB, h) * glow + uBackdrop * smoothstep(0.0, 0.35, fade);
    gl_FragColor = vec4(min(light, 1.0), 1.0);
    #include <colorspace_fragment>
  }
`;

function buildSegments(segments: number): InstancedBufferGeometry {
  const rails = buildLogoRails(segments + 1);
  const count = segments * 2;
  const centers = new Float32Array(count * 4);
  const halves = new Float32Array(count * 4);
  const before = new Float32Array(count * 4);
  const after = new Float32Array(count * 4);
  const span = new Float32Array(count * 2);
  const side = new Float32Array(count);
  const logoA = new Float32Array(count * 3);
  const logoB = new Float32Array(count * 3);
  const color = new Color();
  // Échantillon k du S : milieu du trait, puis demi-largeur.
  const sampleAt = (k: number) => {
    const at = Math.min(Math.max(k, 0), segments) * 2;
    const { centers: c, halfWidths: h } = rails;
    return [c[at], c[at + 1], h[at], h[at + 1]];
  };

  for (let i = 0; i < count; i++) {
    const at = i >> 1;
    const pair = (values: Float32Array) => values.subarray(at * 2, at * 2 + 4);
    centers.set(pair(rails.centers), i * 4);
    halves.set(pair(rails.halfWidths), i * 4);
    before.set(sampleAt(at - 1), i * 4);
    after.set(sampleAt(at + 2), i * 4);
    span.set(rails.params.subarray(at, at + 2), i * 2);
    side[i] = i % 2 ? 1 : -1;
    logoColorAt(rails.params[at], color).toArray(logoA, i * 3);
    logoColorAt(rails.params[at + 1], color).toArray(logoB, i * 3);
  }

  const geometry = new InstancedBufferGeometry();
  geometry.instanceCount = count;
  geometry.setIndex([0, 1, 2, 2, 1, 3]);
  geometry.setAttribute(
    "position",
    new BufferAttribute(
      new Float32Array([-1, -1, 0, 1, -1, 0, -1, 1, 0, 1, 1, 0]),
      3
    )
  );
  const attributes = {
    aCenters: [centers, 4],
    aHalves: [halves, 4],
    aBefore: [before, 4],
    aAfter: [after, 4],
    aSpan: [span, 2],
    aSide: [side, 1],
    aLogoA: [logoA, 3],
    aLogoB: [logoB, 3],
  } as const;
  for (const [name, [array, size]] of Object.entries(attributes))
    geometry.setAttribute(name, new InstancedBufferAttribute(array, size));
  return geometry;
}

export function createHalo(
  segments: number,
  shared: ThreadUniforms & Record<string, IUniform>
) {
  const material = new ShaderMaterial({
    name: "fil-halo",
    uniforms: shared,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    blending: CustomBlending,
    blendEquation: MaxEquation,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const mesh = new Mesh(buildSegments(segments), material);
  mesh.renderOrder = 2;
  mesh.frustumCulled = false;

  return {
    object: mesh,
    /** Le S est plein : son corps doit cacher la lueur qui passe derrière lui. */
    setBehindLogo(behind: boolean) {
      material.depthTest = behind;
    },
    dispose() {
      mesh.geometry.dispose();
      material.dispose();
    },
  };
}
