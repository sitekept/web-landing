import {
  BufferAttribute,
  BufferGeometry,
  Color,
  CustomBlending,
  DoubleSide,
  OneFactor,
  OneMinusSrcAlphaFactor,
  ShaderMaterial,
  Vector2,
  Vector3,
  type IUniform,
} from "three";

export const LUEUR = { cyan: "#2ee6ff", violet: "#8a5cff" } as const;

/** Cotes des modèles utiles aux matières (voir scripts/scene-3d/appareils). */
export interface Reperes {
  largeur: number;
  hauteur: number;
  /** Rayon du cercle le plus proche des coins à courbure progressive. */
  coin: number;
  /** Faces avant et arrière de la coque, hauteur de la rainure (z). */
  face: number;
  dos: number;
  rainure: number;
  /** Largeur du halo autour de la coque. */
  halo: number;
}

/** Lueur du liseré, partagée par l'alu voisin, le trait et le halo. */
export interface GlowUniforms {
  uGlow: IUniform<number>;
  uRainure: IUniform<number>;
  /** Limites de la coque : dos (z) et bas (y). Au-delà, c'est le pied. */
  uCoque: IUniform<Vector2>;
  uCentre: IUniform<Vector3>;
  uCorps: IUniform<Vector3>;
  uCoin: IUniform<number>;
  uHalo: IUniform<number>;
  uCyan: IUniform<Color>;
  uViolet: IUniform<Color>;
  [nom: string]: IUniform;
}

export function createGlowUniforms(r: Reperes): GlowUniforms {
  return {
    uGlow: { value: 0 },
    uRainure: { value: r.rainure },
    uCoque: { value: new Vector2(r.dos - 0.0006, -r.hauteur / 2 - 0.0006) },
    uCentre: { value: new Vector3(0, 0, (r.face + r.dos) / 2) },
    uCorps: { value: new Vector3(r.largeur / 2, r.hauteur / 2, (r.face - r.dos) / 2) },
    uCoin: { value: r.coin },
    uHalo: { value: r.halo },
    uCyan: { value: new Color(LUEUR.cyan) },
    uViolet: { value: new Color(LUEUR.violet) },
  };
}

/** `teinteGlow(p)` : du cyan (en haut à gauche) au violet (en bas à droite). */
export const GLOW_GLSL = /* glsl */ `
uniform float uGlow, uRainure;
uniform vec2 uCoque;
uniform vec3 uCorps, uCyan, uViolet;
vec3 teinteGlow(vec3 p) {
  return mix(uCyan, uViolet, smoothstep(-0.9, 0.9, (p.x - 0.45 * p.y) / min(uCorps.x, 1.2 * uCorps.y)));
}`;

/**
 * Ajoute au trait de la rainure les quatre coins du halo : tout le liseré
 * tient ainsi en un appel de dessin. `aHalo.z` vaut 1 pour le halo.
 */
export function ajouteHalo(trait: BufferGeometry): BufferGeometry {
  const source = trait.getAttribute("position");
  const n = source.count;
  const positions = new Float32Array((n + 4) * 3);
  positions.set(source.array as Float32Array);
  const halo = new Float32Array((n + 4) * 3);
  halo.set([-1, -1, 1, 1, -1, 1, 1, 1, 1, -1, 1, 1], n * 3);
  const index = Array.from(trait.getIndex()!.array);
  index.push(n, n + 1, n + 2, n, n + 2, n + 3);
  const geometrie = new BufferGeometry();
  geometrie.setAttribute("position", new BufferAttribute(positions, 3));
  geometrie.setAttribute("aHalo", new BufferAttribute(halo, 3));
  geometrie.setIndex(index);
  trait.dispose();
  return geometrie;
}

/**
 * Le liseré : un trait dans la rainure, et un halo autour de la silhouette.
 *
 * Le halo n'est pas un objet posé dans la scène. Pour chaque pixel, on mesure
 * à quelle distance de la coque passe le rayon de la caméra : la lueur suit la
 * silhouette sous tous les angles, sans jamais s'éteindre de profil. Elle est
 * dessinée au fond de la profondeur : tout objet opaque la cache, la coque
 * d'abord. Elle ne peut donc blanchir ni l'alu, ni un écran placé derrière.
 *
 * Les couleurs se mélangent au fond au lieu de s'y ajouter : elles restent
 * entre le fond, le cyan et le violet. Le mesh doit avoir `frustumCulled`
 * faux et passer avant les autres objets transparents.
 */
export function createGlowLine(glow: GlowUniforms): ShaderMaterial {
  return new ShaderMaterial({
    uniforms: glow,
    transparent: true,
    depthWrite: false,
    side: DoubleSide,
    blending: CustomBlending,
    blendSrc: OneFactor,
    blendDst: OneMinusSrcAlphaFactor,
    toneMapped: false,
    vertexShader: /* glsl */ `
attribute vec3 aHalo;
uniform vec3 uCentre, uCorps;
uniform float uHalo;
varying vec3 vPlace, vOeil, vRayon;
varying float vEstHalo;
void main() {
  vEstHalo = aHalo.z;
  vPlace = position;
  vOeil = vRayon = vec3(0.0);
  if (aHalo.z < 0.5) {
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    return;
  }
  // Un carré face à la caméra, qui couvre la sphère autour de la coque.
  vec3 c = (modelViewMatrix * vec4(uCentre, 1.0)).xyz;
  float r = (length(uCorps) + uHalo) * length(modelViewMatrix[0].xyz);
  float d = length(c);
  vec3 p;
  if (d > r * 1.05) {
    vec3 w = c / d;
    vec3 u = normalize(cross(abs(w.y) > 0.99 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0), w));
    p = c + (u * aHalo.x + cross(w, u) * aHalo.y) * r * d / sqrt(d * d - r * r);
  } else {
    // Caméra tout près : le carré couvre l'image.
    vec4 q = inverse(projectionMatrix) * vec4(aHalo.xy, 0.5, 1.0);
    p = q.xyz / q.w;
  }
  mat4 retour = inverse(modelViewMatrix);
  vOeil = (retour * vec4(0.0, 0.0, 0.0, 1.0)).xyz;
  vRayon = (retour * vec4(p, 0.0)).xyz;
  gl_Position = projectionMatrix * vec4(p, 1.0);
  gl_Position.z = gl_Position.w * 0.99999;
}`,
    fragmentShader: /* glsl */ `
varying vec3 vPlace, vOeil, vRayon;
varying float vEstHalo;
uniform vec3 uCentre;
uniform float uCoin, uHalo;
${GLOW_GLSL}
/** Distance à la coque, vue comme une plaque à coins ronds. */
float coque(vec3 p) {
  vec2 q = abs(p.xy) - uCorps.xy + uCoin;
  float plan = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - uCoin;
  vec2 w = vec2(plan, abs(p.z) - uCorps.z);
  return length(max(w, 0.0)) + min(max(w.x, w.y), 0.0);
}
void main() {
  vec3 teinte;
  float force = 1.0;
  if (vEstHalo < 0.5) {
    teinte = teinteGlow(vPlace);
  } else {
    vec3 o = vOeil - uCentre;
    vec3 dir = normalize(vRayon);
    float milieu = -dot(o, dir);
    float rayon = length(uCorps) + uHalo;
    // La forme est convexe : section dorée jusqu'au point le plus proche.
    float a = max(milieu - rayon, 0.0), b = milieu + rayon;
    float x = b - 0.618034 * (b - a), y = a + 0.618034 * (b - a);
    float dx = coque(o + dir * x), dy = coque(o + dir * y);
    for (int i = 0; i < 15; i++) {
      if (dx < dy) { b = y; y = x; dy = dx; x = b - 0.618034 * (b - a); dx = coque(o + dir * x); }
      else { a = x; x = y; dx = dy; y = a + 0.618034 * (b - a); dy = coque(o + dir * y); }
    }
    float pres = clamp(1.0 - max(min(dx, dy), 0.0) / uHalo, 0.0, 1.0);
    if (pres <= 0.0) discard;
    force = 0.60 * pow(pres, 6.0) + 0.26 * pres * pres;
    // Teinte prise du côté de la coque tourné vers la caméra : elle répond à
    // celle du flanc visible et glisse sans saut pendant la rotation.
    teinte = teinteGlow(o + dir * milieu - dir * 0.8 * uCorps.x);
    // Un grain invisible évite les bandes dans le dégradé.
    force += (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 110.0 * min(pres * 8.0, 1.0);
  }
  gl_FragColor = vec4(teinte, 1.0);
  #include <colorspace_fragment>
  gl_FragColor *= clamp(force, 0.0, 1.0) * uGlow;
}`,
  });
}
