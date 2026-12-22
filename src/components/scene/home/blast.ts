import {
  AdditiveBlending,
  BufferAttribute,
  Color,
  InstancedBufferAttribute,
  InstancedBufferGeometry,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
} from "three";
import { NEON } from "../sphere/palette";

/**
 * La lumière de l'onde de choc : le voile qui assombrit l'image pendant la
 * charge, le front, et les traînées aspirées par la sphère.
 */

/** Un grain d'un demi-niveau : aucun dégradé ne fait de bandes ni de marches. */
const GRAIN = /* glsl */ `
  float hash(vec2 p) {
    vec3 q = fract(vec3(p.xyx) * 0.1031);
    q += dot(q, q.yzx + 33.33);
    return fract((q.x + q.y) * q.z);
  }
  // Bruit triangulaire, différent pour chaque couleur.
  vec3 grain(vec2 p) {
    return vec3(
      hash(p) + hash(p + 17.3),
      hash(p + 41.7) + hash(p + 73.1),
      hash(p + 97.9) + hash(p + 131.5)
    ) / 255.0 - 1.0 / 255.0;
  }
`;

/** Le front : un anneau principal, un second plus fin, et une traîne rayonnante. */
export function createFront(reach: number) {
  const uniforms = {
    uRadius: { value: 0 },
    uForce: { value: 0 },
    uFlash: { value: 0 },
    uReach: { value: reach },
    uBlue: { value: new Color(NEON.bleu) },
    uViolet: { value: new Color(NEON.violet) },
  };
  const material = new ShaderMaterial({
    name: "onde",
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: false,
    vertexShader: /* glsl */ `
      varying vec2 vAt;
      void main() {
        vAt = position.xy;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uRadius;
      uniform float uForce;
      uniform float uFlash;
      uniform float uReach;
      uniform vec3 uBlue;
      uniform vec3 uViolet;
      varying vec2 vAt;
      ${GRAIN}

      // Rayons de la traîne : des ondulations autour du centre, sans couture.
      float rays(vec2 dir) {
        float a = sin(dot(dir, vec2(7.0, 3.0)) * 3.1) + sin(dot(dir, vec2(-4.0, 9.0)) * 2.7 + 1.3);
        float b = sin(dot(dir, vec2(13.0, -8.0)) * 2.3 + 0.7);
        return smoothstep(-1.2, 2.6, a + b * 0.8);
      }

      void main() {
        float away = length(vAt);
        vec2 dir = vAt / max(away, 1e-4);
        float gap = away - uRadius;
        float behind = max(-gap, 0.0);

        // L'anneau principal : franc devant, plus doux derrière.
        float width = gap > 0.0 ? 0.075 : 0.2;
        float ring = exp(-gap * gap / (width * width));
        float line = exp(-gap * gap * 900.0);
        // Le second, en retrait.
        float late = away - uRadius * 0.74;
        float second = exp(-late * late * 160.0) * smoothstep(0.5, 1.6, uRadius);
        // La traîne, qui s'éteint vers le centre.
        float trail = exp(-behind * 1.15) * step(gap, 0.0) * mix(0.35, 1.0, rays(dir));

        vec3 hue = mix(uBlue, uViolet, smoothstep(0.05, 1.5, behind + 0.35 * dir.y));
        vec3 white = vec3(0.86, 0.95, 1.0);
        vec3 light = hue * (ring * 0.8 + trail * 0.34)
          + mix(uViolet, white, 0.25) * second * 0.4
          + white * line * 0.85;
        light *= uForce;
        light += mix(white, uBlue, smoothstep(0.0, 2.6, away))
          * exp(-away * away * 0.34) * uFlash;

        gl_FragColor = vec4(light, 1.0);
        #include <colorspace_fragment>
        gl_FragColor.rgb = max(gl_FragColor.rgb + grain(gl_FragCoord.xy) * step(0.0005, max(light.r, light.b)), 0.0);
      }
    `,
  });
  const mesh = new Mesh(new PlaneGeometry(reach * 2.6, reach * 2.6), material);
  mesh.renderOrder = 20;
  mesh.frustumCulled = false;
  return { mesh, uniforms, material };
}

/** Le voile : posé sur le fond, derrière tous les objets. */
export function createVeil() {
  const uniforms = { uForce: { value: 0 } };
  const material = new ShaderMaterial({
    name: "voile",
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
    vertexShader: /* glsl */ `
      varying vec2 vAt;
      void main() {
        vAt = position.xy;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uForce;
      varying vec2 vAt;
      ${GRAIN}
      void main() {
        float edge = smoothstep(0.0, 1.5, length(vAt));
        vec3 color = vec3(0.016, 0.035, 0.11) + grain(gl_FragCoord.xy);
        gl_FragColor = vec4(color, uForce * mix(0.45, 0.8, edge));
      }
    `,
  });
  const mesh = new Mesh(new PlaneGeometry(2, 2), material);
  mesh.renderOrder = -3;
  mesh.frustumCulled = false;
  return { mesh, uniforms, material };
}

const STREAKS = 150;

/** Des traits de lumière qui filent vers la sphère. */
export function createStreaks(reach: number) {
  const uniforms = {
    /** Avancée, de 0 à 1 : chaque trait a son propre départ. */
    uPhase: { value: 0 },
    uGain: { value: 0 },
    uLength: { value: 1 },
    uReach: { value: reach },
    uBlue: { value: new Color(NEON.bleu) },
    uViolet: { value: new Color(NEON.violet) },
  };
  const material = new ShaderMaterial({
    name: "trainees",
    uniforms,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    blending: AdditiveBlending,
    toneMapped: false,
    vertexShader: /* glsl */ `
      uniform float uPhase;
      uniform float uGain;
      uniform float uLength;
      uniform float uReach;
      uniform vec3 uBlue;
      uniform vec3 uViolet;
      attribute vec4 aSeed;
      varying vec2 vAt;
      varying vec3 vLight;
      void main() {
        float p = clamp((uPhase - aSeed.z * 0.5) / 0.5, 0.0, 1.0);
        float start = mix(0.35, 1.0, aSeed.y) * uReach;
        float tip = start * (1.0 - p * p * p);
        float tail = min(tip + uLength * start * p * (0.4 + aSeed.w), start);
        float angle = aSeed.x * 6.2831853;
        vec2 dir = vec2(cos(angle), sin(angle));
        float width = mix(0.012, 0.034, aSeed.w);
        vec2 at = dir * mix(tail, tip, uv.x) + vec2(-dir.y, dir.x) * (uv.y - 0.5) * 2.0 * width;
        vAt = uv;
        vLight = mix(uBlue, uViolet, aSeed.w) * uGain * sin(3.1415927 * p) * mix(0.5, 1.0, aSeed.y);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(at, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec2 vAt;
      varying vec3 vLight;
      void main() {
        float across = 1.0 - abs(vAt.y * 2.0 - 1.0);
        float along = vAt.x * vAt.x;
        vec3 light = vLight * across * across * along
          + vec3(0.8, 0.93, 1.0) * length(vLight) * pow(across, 6.0) * along * along * 0.5;
        gl_FragColor = vec4(light, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });

  const geometry = new InstancedBufferGeometry();
  geometry.setIndex([0, 1, 2, 2, 1, 3]);
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(12), 3));
  geometry.setAttribute("uv", new BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2));
  const seeds = new Float32Array(STREAKS * 4);
  // Tirage fixe, bien réparti : la même image à chaque passage.
  for (let i = 0; i < STREAKS; i++)
    for (let k = 0; k < 4; k++)
      seeds[i * 4 + k] = ((i + 0.5) * [0.61803, 0.75488, 0.56984, 0.43016][k]) % 1;
  geometry.setAttribute("aSeed", new InstancedBufferAttribute(seeds, 4));
  geometry.instanceCount = STREAKS;
  const mesh = new Mesh(geometry, material);
  mesh.renderOrder = 19;
  mesh.frustumCulled = false;
  return { mesh, uniforms, material };
}
