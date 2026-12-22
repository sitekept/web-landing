import {
  CustomBlending,
  Mesh,
  OneFactor,
  OneMinusSrcAlphaFactor,
  OneMinusSrcColorFactor,
  PlaneGeometry,
  ShaderMaterial,
  type IUniform,
} from "three";
import { BACKDROP_LIGHT, DITHER, GLOW_LIGHT } from "./backdrop";
import { ADD_LIGHT } from "./light-blend";

/**
 * La bulle de verre : un rectangle calé sur la sphère à l'écran, où chaque pixel
 * calcule le point touché sur une sphère parfaite (aucun maillage, aucune
 * facette). Les reflets viennent d'un studio photo écrit en GLSL (boîtes à
 * lumière nettes à toutes les tailles, aucun fichier HDR), partagé par les deux
 * qualités : seule la réfraction change.
 *
 * - `high` : le verre lit l'image du fil (voir thread-pass.ts) et la dévie ;
 * - `low`  : simple couche transparente posée sur le fil.
 */
const STUDIO = /* glsl */ `
  uniform vec4 uHeart;
  uniform vec3 uDeep;
  uniform vec3 uGlass;

  // Boîte à lumière rectangulaire vue depuis la bulle, bords adoucis.
  float softbox(vec3 ray, vec3 toward, vec3 right, vec2 size, float blur) {
    float ahead = dot(ray, toward);
    vec2 at = vec2(dot(ray, right), dot(ray, cross(toward, right))) / max(ahead, 1e-3);
    vec2 edge = smoothstep(size + blur, size - blur, abs(at));
    return ahead > 0.0 ? edge.x * edge.y : 0.0;
  }

  vec3 studio(vec3 ray) {
    vec3 light = mix(uDeep, uGlass * 0.35, smoothstep(-0.9, 1.0, ray.y));

    // Grande boîte en haut à gauche, coupée en deux comme une fenêtre.
    vec3 key = normalize(vec3(-0.68, 0.68, 0.12));
    vec3 keyRight = normalize(cross(vec3(0.0, 1.0, 0.0), key));
    float window = softbox(ray, key, keyRight, vec2(0.5, 0.36), 0.035);
    float sheen = smoothstep(0.45, 0.95, ray.y);
    light += vec3(0.5, 0.74, 1.0) * window * mix(0.8, 11.0, sheen);

    // Bandeau bleu à droite, lumière violette par-dessous.
    vec3 strip = normalize(vec3(0.95, 0.12, -0.22));
    light += mix(uGlass, vec3(1.0), 0.25) * 3.4
      * softbox(ray, strip, normalize(cross(vec3(0.0, 1.0, 0.0), strip)), vec2(0.12, 0.9), 0.06);
    vec3 floorBox = normalize(vec3(-0.12, -0.96, -0.12));
    light += uViolet * 3.0
      * softbox(ray, floorBox, vec3(1.0, 0.0, 0.0), vec2(0.8, 0.28), 0.22);
    return light;
  }

  // Part du pixel couverte par la bulle : distance du rayon à son centre. Le
  // contour est donc un vrai cercle, lissé par le shader.
  float coverage(vec3 toEye) {
    float away = length(cross(toEye, uHeart.xyz)) * 1.5 / uHeart.w;
    return clamp((1.0 - away) / fwidth(away), 0.0, 1.0);
  }

  // Point touché par le rayon, sur une sphère à peine plus grande que la bulle :
  // au contour, le verre garde ainsi un reste d'épaisseur.
  vec3 hitAt(vec3 ray, out vec3 normal) {
    float radius = uHeart.w / 1.5 * 1.005;
    float along = dot(ray, uHeart.xyz);
    float inside = radius * radius - dot(uHeart.xyz, uHeart.xyz) + along * along;
    vec3 hit = ray * (along - sqrt(max(inside, 0.0)));
    normal = normalize(hit - uHeart.xyz);
    return hit;
  }

  // Ce que le verre ajoute (rgb) et ce qu'il retient (a).
  vec4 glassLayer(vec3 normal, vec3 toEye) {
    float facing = clamp(dot(normal, toEye), 0.0, 1.0);
    float grazing = 1.0 - facing;
    float fresnel = 0.05 + 0.95 * pow(grazing, 5.0);

    vec3 front = studio(reflect(-toEye, normal)) * fresnel;

    // Second reflet, retourné, sur la paroi du fond.
    vec3 backNormal = normalize(normal - 2.0 * facing * toEye);
    vec3 back = studio(reflect(-toEye, -backNormal)) * 0.014 * vec3(0.6, 0.8, 1.0) * (1.0 - fresnel);

    // Liseré : cyan en haut, violet en bas, fin et net.
    float high = smoothstep(-0.7, 0.6, normal.y + normal.x * 0.35);
    vec3 rim = mix(uViolet, uGlass, high) * pow(grazing, 3.2) * 0.5
      + mix(uViolet, uBlue, high) * pow(grazing, 11.0) * 1.8;
    vec3 light = front + back + rim * (1.0 + 0.6 * uPulse);

    // Juste avant le bord, le verre est plus épais : il assombrit un peu.
    float thick = smoothstep(0.45, 0.9, grazing) * 0.34;
    return vec4(light, max(fresnel, thick)) * uPresence;
  }
`;

/** Un rectangle posé sur la bulle : `uFrame` donne ses coins à l'écran. */
const VERTEX = /* glsl */ `
  uniform vec4 uFrame;
  uniform vec4 uHeart;
  varying vec3 vRay;
  varying vec2 vScreen;
  void main() {
    vScreen = mix(uFrame.xy, uFrame.zw, position.xy * 0.5 + 0.5);
    vRay = vec3(
      (vScreen + projectionMatrix[2].xy) / vec2(projectionMatrix[0][0], projectionMatrix[1][1]),
      -1.0
    );
    // Profondeur de la face avant de la bulle.
    vec4 front = projectionMatrix * vec4(0.0, 0.0, uHeart.z + uHeart.w / 1.5, 1.0);
    gl_Position = vec4(vScreen * front.w, front.z, front.w);
  }
`;

const REFRACTING = /* glsl */ `
  #define IOR 1.1
  #define THICKNESS 1.3
  // Écart d'indice entre le rouge et le bleu : une irisation à peine visible.
  #define DISPERSION 0.003

  ${DITHER}
  ${GLOW_LIGHT}
  ${ADD_LIGHT}
  ${BACKDROP_LIGHT}
  ${STUDIO}

  uniform sampler2D uThread;
  uniform sampler2D uShine;
  uniform vec4 uCrop;
  uniform mat4 projectionMatrix;
  varying vec3 vRay;
  varying vec2 vScreen;

  // Épaisseur de la paroi traversée. La déviation culmine un peu avant le bord,
  // puis revient à zéro sur le contour : l'image du fil s'écarte sans se replier,
  // et rien ne vient ébrécher le cercle.
  float wallBend(float facing) {
    return mix(0.24, 0.1, smoothstep(0.4, 0.8, facing)) * smoothstep(0.0, 0.4, facing);
  }

  // L'image du fil : couleur (rgb), et part cachée par le fil lui-même (a).
  vec4 threadAt(vec2 screen) {
    return texture2D(uThread, screen * uCrop.xy + uCrop.zw);
  }

  // Sa lueur, qui se combine par maximum à tout le reste.
  vec3 shineAt(vec2 screen) {
    return texture2D(uShine, screen * uCrop.xy + uCrop.zw).rgb;
  }

  // Lueur du noyau vue à travers un point.
  vec3 glowAt(vec3 point) {
    return glowLight((point.xy * (uHeart.z / point.z) - uHeart.xy) / uHeart.w);
  }

  void main() {
    vec3 ray = normalize(vRay);
    vec3 normal;
    vec3 hit = hitAt(ray, normal);
    float whole = coverage(-ray);

    // Paroi creuse : presque rien n'est dévié au centre, tout se joue au bord.
    float bend = THICKNESS * uPresence * uHeart.w / 1.5 * wallBend(clamp(-dot(normal, ray), 0.0, 1.0));
    vec4 thread = vec4(0.0);
    vec3 hides;
    vec2 seen;
    vec3 glow;
    for (int i = 0; i < 3; i++) {
      float ior = IOR + DISPERSION * float(i - 1);
      vec3 exit = hit + normalize(refract(ray, normal, 1.0 / ior)) * bend;
      vec4 clip = projectionMatrix * vec4(exit, 1.0);
      vec4 texel = threadAt(clip.xy / clip.w);
      thread[i] = texel[i];
      hides[i] = texel.a;
      if (i == 1) {
        seen = clip.xy / clip.w;
        glow = glowAt(exit);
      }
    }
    vec3 shine = shineAt(seen);
    vec3 behind = max(thread.rgb, hides * shine)
      + (1.0 - hides) * max(backdropAt(seen) + glow, shine);
    vec4 layer = glassLayer(normal, -ray);
    vec3 glass = encode(behind * (1.0 - layer.a) + layer.rgb);

    // Autour de la bulle : le halo peut dépasser un peu pendant le morph.
    vec3 under = encode(backdropAt(vScreen)) + addLight(glowAt(ray));
    vec4 plain = threadAt(vScreen);
    vec3 strand = encode(plain.rgb / max(plain.a, 1e-3));
    vec3 outside = max(mix(under, strand, plain.a), encode(shineAt(vScreen)));

    // Le fond déjà dessiné reste en place ; on n'ajoute que la différence. Un
    // objet placé derrière la bulle se voit donc à travers elle.
    vec3 color = mix(outside, glass, whole) + dither(gl_FragCoord.xy);
    float hidden = mix(plain.a, 1.0 - (1.0 - hides.g) * (1.0 - layer.a), whole);
    gl_FragColor = vec4(max(color - under * (1.0 - hidden), 0.0), hidden);
  }
`;

const LAYERED = /* glsl */ `
  ${GLOW_LIGHT}
  ${ADD_LIGHT}
  ${STUDIO}
  varying vec3 vRay;
  void main() {
    vec3 ray = normalize(vRay);
    vec3 normal;
    hitAt(ray, normal);
    gl_FragColor = vec4(screenLayer(glassLayer(normal, -ray) * coverage(-ray)), 1.0);
  }
`;

export interface GlassUniforms extends Record<string, IUniform> {
  uPresence: IUniform<number>;
}

export function createGlass(refract: boolean, shared: GlassUniforms) {
  const material = new ShaderMaterial({
    name: refract ? "verre" : "verre-leger",
    uniforms: shared,
    vertexShader: VERTEX,
    fragmentShader: refract ? REFRACTING : LAYERED,
    transparent: true,
    depthWrite: false,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: refract ? OneMinusSrcAlphaFactor : OneMinusSrcColorFactor,
    toneMapped: false,
  });
  const mesh = new Mesh(new PlaneGeometry(2, 2), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 10;

  return {
    object: mesh,
    /** 1 : verre plein. 0 : effacé. */
    setPresence(presence: number) {
      shared.uPresence.value = presence;
      mesh.visible = presence > 0.001;
    },
    dispose() {
      mesh.geometry.dispose();
      material.dispose();
    },
  };
}
