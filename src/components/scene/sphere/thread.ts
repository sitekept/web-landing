import {
  BufferAttribute,
  BufferGeometry,
  Color,
  Mesh,
  ShaderMaterial,
  type IUniform,
} from "three";
import { DITHER, GLOW_LIGHT } from "./backdrop";
import { COIL, type ThreadUniforms } from "./coil";
import { buildLogoRails } from "./logo-rails";
import { logoColorAt } from "./palette";

/**
 * Le cœur du fil. Une seule géométrie de tube, fixe : sa forme est calculée
 * dans le shader. Enroulé, il suit une courbe tracée sur une sphère ; déroulé,
 * chaque sommet rejoint le contour du S (attributs tirés du tracé du logo).
 */
const VERTEX = /* glsl */ `
  ${COIL}

  attribute float aU;
  attribute vec2 aRing;
  attribute vec2 aHalf;
  attribute vec2 aSlope;
  attribute vec3 aLogo;

  // « centroid » : sans lui, au ras du tube, quelques pixels isolés s'allument.
  centroid varying vec3 vNormalView;
  varying vec3 vTangentView;
  varying vec3 vView;
  varying vec3 vLogo;
  varying float vU;
  varying float vEnergy;
  varying float vDepth;
  varying vec2 vRing;

  void main() {
    const float STEP = 0.0003;
    vec3 radial;
    vec3 ignored;
    vec3 coil = coilAt(aU, radial);
    vec3 coilSlope = (coilAt(aU + STEP, ignored) - coilAt(aU - STEP, ignored)) / (2.0 * STEP);

    vec3 center = mix(coil, position, uFlat);
    vec3 tangent = normalize(mix(coilSlope, vec3(aSlope, 0.0), uFlat));

    // Repère du tube. Enroulé, la normale part du centre de la sphère ; une
    // fois la courbe presque à plat, elle vient vers nous. Le fil est rond au
    // moment du passage : il ne se voit pas, et rien ne se tord.
    vec3 up = uPress > 0.75 ? vec3(0.0, 0.0, 1.0) : radial;
    vec3 side = normalize(cross(up, tangent));
    up = cross(tangent, side);

    float energy = energyAt(aU);
    float radius = radiusAt(aU, energy);
    float halfWidth = length(aHalf);
    vec3 halfDir = halfWidth > 1e-5 ? vec3(aHalf / halfWidth, 0.0) : side;

    vec3 offsetCoil = (side * aRing.x + up * aRing.y) * radius;
    vec3 offsetLogo = halfDir * aRing.x * halfWidth
      + vec3(0.0, 0.0, aRing.y * LOGO_DEPTH * smoothstep(0.0, 0.12, halfWidth));
    float shape = shapeAt();
    vec3 offset = mix(offsetCoil, offsetLogo, shape);

    vec4 viewCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
    vec4 view = modelViewMatrix * vec4(center + offset, 1.0);
    float scale = length(modelViewMatrix[0].xyz);

    vNormalView = mat3(modelViewMatrix) * offset;
    vTangentView = mat3(modelViewMatrix) * tangent;
    vView = view.xyz;
    vDepth = (view.z - viewCenter.z) / (0.8 * scale);
    vU = aU;
    vEnergy = energy;
    vLogo = aLogo;
    float width = mix(radius, halfWidth, shape);
    vRing = vec2(aRing.x * width, width);

    gl_Position = projectionMatrix * view;
  }
`;

const FRAGMENT = /* glsl */ `
  ${COIL}
  ${GLOW_LIGHT}
  ${DITHER}

  uniform vec3 uCore;
  uniform vec4 uHeart;

  centroid varying vec3 vNormalView;
  varying vec3 vTangentView;
  varying vec3 vView;
  varying vec3 vLogo;
  varying float vU;
  varying float vEnergy;
  varying float vDepth;
  varying vec2 vRing;

  void main() {
    // Position en travers du fil, 1 au milieu : le cœur blanc suit le fil sans
    // s'interrompre dans les virages, où le tube fuit le regard.
    vec3 tangent = normalize(vTangentView);
    vec3 toEye = -normalize(vView);
    vec3 across = toEye - tangent * dot(toEye, tangent);
    float facing = clamp(dot(normalize(vNormalView), across / max(length(across), 0.12)), 0.0, 1.0);
    float near = nearness(vDepth);
    float pulse = uTalk * vEnergy * (0.4 + 0.6 * uVoice);

    vec3 neon = neonAt(vU, uBlue, uViolet);
    float hot = smoothstep(0.72, 1.0, facing) * pow(near, 4.0) * (1.0 + 0.5 * pulse);
    // Le blanc s'éteint dans le néon avant que le corps prenne le bleu du logo :
    // fondu directement vers un bleu sombre, il passerait par un gris mauve.
    hot *= 1.0 - smoothstep(0.0, 0.2, uFlat);
    vec3 thread = mix(neon * mix(0.45, 1.3, near) * (1.0 + 0.35 * pulse), uCore, clamp(hot, 0.0, 1.0));

    // La lueur du noyau baigne ce qui passe derrière elle, et s'efface peu à
    // peu devant : aucune limite nette sur le fil.
    vec2 at = (vView.xy * (uHeart.z / vView.z) - uHeart.xy) / uHeart.w;
    thread += glowLight(at) * smoothstep(0.3, -0.3, vDepth);

    // À plat : le dégradé du logo, avec un liseré clair le long des rives.
    float toEdge = vRing.y - abs(vRing.x);
    float rim = 1.0 - smoothstep(0.0, 0.028, toEdge);
    vec3 logo = mix(vLogo, mix(neon, uCore, 0.45), rim * 0.85);

    float solid = smoothstep(0.0, 0.5, uFlat);
    gl_FragColor = vec4(mix(thread, logo, solid), 1.0);
    #include <colorspace_fragment>
    // Grand aplat : sans tramage, le dégradé se verrait en bandes.
    gl_FragColor.rgb += dither(gl_FragCoord.xy) * solid;
  }
`;

function buildTube(samples: number, sides: number): BufferGeometry {
  const rails = buildLogoRails(samples);
  const count = samples * (sides + 1);
  const position = new Float32Array(count * 3);
  const along = new Float32Array(count);
  const ring = new Float32Array(count * 2);
  const half = new Float32Array(count * 2);
  const slope = new Float32Array(count * 2);
  const logo = new Float32Array(count * 3);
  const index = new Uint16Array((samples - 1) * sides * 6);
  const color = new Color();

  let v = 0;
  for (let i = 0; i < samples; i++) {
    logoColorAt(rails.params[i], color);
    for (let j = 0; j <= sides; j++, v++) {
      const angle = (j / sides) * Math.PI * 2;
      position.set([rails.centers[i * 2], rails.centers[i * 2 + 1], 0], v * 3);
      along[v] = rails.params[i];
      ring.set([Math.cos(angle), Math.sin(angle)], v * 2);
      half.set([rails.halfWidths[i * 2], rails.halfWidths[i * 2 + 1]], v * 2);
      slope.set([rails.slopes[i * 2], rails.slopes[i * 2 + 1]], v * 2);
      logo.set([color.r, color.g, color.b], v * 3);
    }
  }

  let k = 0;
  for (let i = 0; i < samples - 1; i++)
    for (let j = 0; j < sides; j++) {
      const a = i * (sides + 1) + j;
      const b = a + sides + 1;
      index.set([a, a + 1, b, b, a + 1, b + 1], k);
      k += 6;
    }

  const geometry = new BufferGeometry();
  geometry.setIndex(new BufferAttribute(index, 1));
  geometry.setAttribute("position", new BufferAttribute(position, 3));
  geometry.setAttribute("aU", new BufferAttribute(along, 1));
  geometry.setAttribute("aRing", new BufferAttribute(ring, 2));
  geometry.setAttribute("aHalf", new BufferAttribute(half, 2));
  geometry.setAttribute("aSlope", new BufferAttribute(slope, 2));
  geometry.setAttribute("aLogo", new BufferAttribute(logo, 3));
  return geometry;
}

/** Le tube : [segments, côtés]. */
export type ThreadDetail = readonly [samples: number, sides: number];

export function createThread(
  detail: ThreadDetail,
  shared: ThreadUniforms & Record<string, IUniform>
) {
  const material = new ShaderMaterial({
    name: "fil-coeur",
    uniforms: shared,
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    toneMapped: false,
  });
  const mesh = new Mesh(buildTube(...detail), material);
  mesh.renderOrder = 1;
  // La forme naît dans le shader : les bornes du processeur seraient fausses.
  mesh.frustumCulled = false;

  return {
    object: mesh,
    dispose() {
      mesh.geometry.dispose();
      material.dispose();
    },
  };
}
