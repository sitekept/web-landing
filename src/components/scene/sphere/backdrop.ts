import {
  AdditiveBlending,
  Color,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  type IUniform,
} from "three";
import { ADD_LIGHT } from "./light-blend";
import { MARINE } from "./palette";

/** Bruit très léger : casse les bandes visibles dans les dégradés sombres. */
export const DITHER = /* glsl */ `
  float dither(vec2 at) {
    return (fract(52.9829189 * fract(dot(at, vec2(0.06711056, 0.00583715)))) - 0.5) / 255.0;
  }
`;

/** Le fond, en lumière linéaire, en un point de l'écran (-1 à 1). */
export const BACKDROP_LIGHT = /* glsl */ `
  uniform vec3 uBase;
  uniform vec3 uHalo;
  uniform vec3 uEdge;
  uniform float uAspect;

  vec3 backdropAt(vec2 screen) {
    vec2 at = screen * vec2(max(uAspect, 1.0), max(1.0 / uAspect, 1.0));
    float away = length(at * vec2(0.8, 1.0) - vec2(0.0, 0.06));
    vec3 color = mix(uBase, uEdge, smoothstep(0.55, 1.9, away));
    return mix(uHalo, color, smoothstep(0.0, 1.15, away));
  }
`;

/**
 * Le fond bleu marine, plein cadre. Il est dessiné dans le canvas (et non en
 * CSS) : le verre relit ces mêmes `uniforms` pour le dévier.
 */
export function createBackdrop() {
  const uniforms = {
    uBase: { value: new Color(MARINE.marine) },
    uHalo: { value: new Color(MARINE.halo) },
    uEdge: { value: new Color(MARINE.bord) },
    uAspect: { value: 1 },
  };
  const material = new ShaderMaterial({
    name: "fond-marine",
    uniforms,
    vertexShader: /* glsl */ `
      varying vec2 vScreen;
      void main() {
        vScreen = position.xy;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      ${DITHER}
      ${BACKDROP_LIGHT}
      varying vec2 vScreen;
      void main() {
        gl_FragColor = vec4(backdropAt(vScreen), 1.0);
        #include <colorspace_fragment>
        gl_FragColor.rgb += dither(gl_FragCoord.xy);
      }
    `,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const mesh = new Mesh(new PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -1000;

  return {
    object: mesh,
    /** Couleurs et proportions du fond, lues aussi par le verre. */
    uniforms,
    setAspect(aspect: number) {
      uniforms.uAspect.value = aspect;
    },
    dispose() {
      mesh.geometry.dispose();
      material.dispose();
    },
  };
}

export type Backdrop = ReturnType<typeof createBackdrop>;

/** La lueur du noyau, en lumière linéaire. `at` : 0 au centre, 1 au bord. */
export const GLOW_LIGHT = /* glsl */ `
  uniform float uPresence;
  uniform float uPulse;
  uniform vec3 uBlue;
  uniform vec3 uViolet;

  vec3 glowLight(vec2 at) {
    float away = length(at);
    float heart = exp(-away * away * 14.0);
    float aura = pow(max(1.0 - away, 0.0), 2.2);
    float seed = exp(-away * away * 90.0);
    vec3 glow = uViolet * heart * (0.2 + 0.3 * uPulse)
      + mix(uViolet, vec3(1.0), 0.55) * seed * (0.4 + 0.8 * uPulse)
      + mix(uBlue, uViolet, 0.45) * aura * (0.1 + 0.2 * uPulse);
    return glow * uPresence;
  }
`;

/**
 * La lueur au cœur de la sphère, toujours face à la caméra. Elle est posée sur
 * le fond, avant le fil : c'est le fil qui ajoute la part qui passe devant lui
 * (voir thread.ts). Un plan testé en profondeur le couperait net.
 */
export function createInnerGlow(shared: Record<string, IUniform>) {
  const material = new ShaderMaterial({
    name: "lueur",
    uniforms: shared,
    vertexShader: /* glsl */ `
      uniform vec4 uHeart;
      varying vec2 vAt;
      void main() {
        vAt = position.xy;
        gl_Position = projectionMatrix * vec4(uHeart.xy + position.xy * uHeart.w, uHeart.z, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      ${DITHER}
      ${ADD_LIGHT}
      ${GLOW_LIGHT}
      varying vec2 vAt;
      void main() {
        vec3 light = addLight(glowLight(vAt));
        gl_FragColor = vec4(max(light + dither(gl_FragCoord.xy), 0.0), 1.0);
      }
    `,
    blending: AdditiveBlending,
    depthTest: false,
    depthWrite: false,
    toneMapped: false,
  });
  const mesh = new Mesh(new PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 0;

  return {
    object: mesh,
    dispose() {
      mesh.geometry.dispose();
      material.dispose();
    },
  };
}
