import {
  CustomBlending,
  DataTexture,
  LinearFilter,
  LinearMipmapLinearFilter,
  MeshStandardMaterial,
  NearestFilter,
  OneFactor,
  OneMinusDstColorFactor,
  RepeatWrapping,
  ShaderMaterial,
  SRGBColorSpace,
  ZeroFactor,
  type Texture,
} from "three";
import { GLOW_GLSL, type GlowUniforms } from "./glow";
import { studioGlsl } from "./studio";

export type DeviceQuality = "high" | "low";

/** Étendue des UV de l'alu dans les GLB, en unités de scène. */
const UV_ETENDUE = 20;
/** Une texture de brossage couvre 1,3 unité le long des fibres, 0,45 en travers. */
const FIBRE = { long: 1.3, large: 0.45 } as const;

/** Suite pseudo-aléatoire fixe : la même texture à chaque visite. */
function hasard(graine: number) {
  let s = graine;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/** Fines rayures horizontales, sans couture. Vert : rugosité. */
export function createBrushTexture(): DataTexture {
  const l = 128;
  const h = 256;
  const data = new Uint8Array(l * h * 4);
  const rnd = hasard(7);
  for (let y = 0; y < h; y++) {
    // Chaque ligne : quelques ondes lentes, pour des fibres qui s'éteignent.
    const base = rnd() - 0.5;
    const ondes = [1, 2, 3].map((k) => ({ k, p: rnd() * 6.283, a: (rnd() - 0.5) * 0.7 }));
    for (let x = 0; x < l; x++) {
      let v = base;
      for (const o of ondes) v += o.a * Math.sin((x / l) * 6.283 * o.k + o.p);
      const g = Math.round(Math.min(Math.max(0.82 + v * 0.26, 0), 1) * 255);
      data.set([g, g, g, 255], (y * l + x) * 4);
    }
  }
  const texture = new DataTexture(data, l, h);
  texture.wrapS = texture.wrapT = RepeatWrapping;
  texture.repeat.set(UV_ETENDUE / FIBRE.long, UV_ETENDUE / FIBRE.large);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearMipmapLinearFilter;
  texture.generateMipmaps = true;
  texture.anisotropy = 8;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Reflet de l'alu brossé. En qualité haute, cinq lectures de l'environnement
 * réparties en travers des fibres : le reflet s'étire comme sur un vrai métal
 * brossé (l'anisotropie de Three.js, elle, blanchit tout en vue rasante).
 */
const ETIREMENT: Record<DeviceQuality, string> = {
  high: /* glsl */ `
    float grain = mix(material.roughness * 1.35, material.roughness, etirement);
    vec3 pas = travers * 0.10 * etirement;
    radiance += 0.28 * getIBLRadiance(geometryViewDir, normal, grain);
    radiance += 0.23 * getIBLRadiance(geometryViewDir, normalize(normal + pas), grain);
    radiance += 0.23 * getIBLRadiance(geometryViewDir, normalize(normal - pas), grain);
    radiance += 0.13 * getIBLRadiance(geometryViewDir, normalize(normal + 2.0 * pas), grain);
    radiance += 0.13 * getIBLRadiance(geometryViewDir, normalize(normal - 2.0 * pas), grain);`,
  low: /* glsl */ `
    radiance += getIBLRadiance(geometryViewDir, normal, material.roughness * 1.3);`,
};

/**
 * Dessus du socle : il renvoie les sources en plein, presque blanc selon
 * l'angle. On borne ce qu'il reçoit pour qu'il garde la valeur du reste.
 */
const SOCLE = /* glsl */ `
    float dessus = coque ? 0.0 : smoothstep(0.8, 0.98, nl.y);
    float fort = max(radiance.r, max(radiance.g, radiance.b));
    float borne = min(fort, 0.56) + 0.10 * (1.0 - exp(-max(fort - 0.56, 0.0) * 5.0));
    // Même teinte froide que le reflet du dos.
    radiance = mix(radiance, radiance * (borne / max(fort, 1e-4)) * vec3(0.93, 0.97, 1.08), dessus);`;

/** Alu brossé clair. `glow` ajoute la lumière que le liseré jette autour de lui. */
export function createAluminium(
  quality: DeviceQuality,
  envMap: Texture,
  brosse: Texture,
  glow: GlowUniforms
): MeshStandardMaterial {
  const alu = new MeshStandardMaterial({
    color: "#e6e9ef",
    metalness: 1,
    roughness: 0.3,
    roughnessMap: brosse,
    envMap,
    vertexColors: true,
  });
  alu.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, glow);
    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        "#include <common>\nvarying vec3 vPlace, vLocale, vAxeX, vAxeY, vAxeZ;"
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
        vPlace = position;
        vLocale = normal;
        vAxeX = normalMatrix[0];
        vAxeY = normalMatrix[1];
        vAxeZ = normalMatrix[2];`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${GLOW_GLSL}\nvarying vec3 vPlace, vLocale, vAxeX, vAxeY, vAxeZ;`)
      .replace(
        "#include <color_fragment>",
        /* glsl */ `#include <color_fragment>
        // Le brossage se voit aussi, très légèrement, dans la teinte.
        diffuseColor.rgb *= ${quality === "high" ? "0.92 + 0.10" : "0.95 + 0.06"} * texture2D(roughnessMap, vRoughnessMapUv).g;`
      )
      .replace(
        "#include <normal_fragment_begin>",
        /* glsl */ `#include <normal_fragment_begin>
        // Sens des fibres, calculé sur la forme exacte : horizontal sur les
        // plats, le long du chant ailleurs (tour vertical pour la coque,
        // horizontal pour le pied).
        vec3 nl = normalize(vLocale);
        bool coque = vPlace.z > uCoque.x && vPlace.y > uCoque.y;
        vec3 axe = coque ? vec3(0.0, 0.0, 1.0) : vec3(0.0, 1.0, 0.0);
        float plat = abs(dot(nl, axe));
        vec3 tour = normalize(cross(axe, nl) + vec3(1e-5, 0.0, 0.0));
        vec3 fibre = plat > 0.97 ? vec3(1.0, 0.0, 0.0) : tour;
        vec3 travers = normalize(cross(vAxeX * fibre.x + vAxeY * fibre.y + vAxeZ * fibre.z, normal));
        // Là où le sens change, l'étirement s'annule : pas de cassure nette.
        float etirement = mix(smoothstep(0.0, 0.028, abs(plat - 0.97)), 1.0, smoothstep(0.9, 1.0, abs(tour.x)));`
      )
      .replace(
        "#include <lights_fragment_maps>",
        ETIREMENT[quality] + SOCLE
      )
      .replace(
        "#include <opaque_fragment>",
        /* glsl */ `// La lueur colore l'alu au bord de la rainure, en le multipliant :
        // brossage, reflets et arêtes restent lisibles, rien ne brûle. Elle
        // s'arrête au flanc : ni le dos, ni les fentes.
        float ecartGlow = 1.0 - smoothstep(0.0, 0.06, abs(vPlace.z - uRainure));
        float flancGlow = 1.0 - smoothstep(0.35, 0.8, abs(nl.z));
        float prise = coque ? 0.72 * uGlow * ecartGlow * ecartGlow * flancGlow : 0.0;
        outgoingLight *= mix(vec3(1.0), teinteGlow(vPlace) * 1.15 + 0.1, prise);
        #include <opaque_fragment>`
      );
  };
  return alu;
}

/**
 * Nuancier des parties sombres, dans l'ordre de `geometrie.py` :
 * bord, cavité, verre noir, graphite, lentille, flash, caoutchouc, diode.
 */
const NUANCIER: readonly [couleur: string, rugosite: number, metal: number][] = [
  ["#0b0c10", 0.5, 1],
  ["#020204", 1, 0],
  ["#1a1c23", 0.1, 1],
  ["#5b6270", 0.3, 1],
  ["#131c46", 0.06, 0.75],
  ["#d9d6cf", 0.16, 0.35],
  ["#07080b", 0.95, 0],
  ["#d9a441", 0.35, 0],
];

export function createDark(envMap: Texture): {
  material: MeshStandardMaterial;
  textures: Texture[];
} {
  const n = NUANCIER.length;
  const teintes = new Uint8Array(n * 4);
  const reglages = new Uint8Array(n * 4);
  NUANCIER.forEach(([couleur, rugosite, metal], i) => {
    const hex = parseInt(couleur.slice(1), 16);
    teintes.set([hex >> 16, (hex >> 8) & 255, hex & 255, 255], i * 4);
    reglages.set([255, Math.round(rugosite * 255), Math.round(metal * 255), 255], i * 4);
  });
  const map = new DataTexture(teintes, n, 1);
  map.colorSpace = SRGBColorSpace;
  const orm = new DataTexture(reglages, n, 1);
  for (const t of [map, orm]) {
    t.magFilter = t.minFilter = NearestFilter;
    t.needsUpdate = true;
  }
  return {
    material: new MeshStandardMaterial({
      map,
      roughnessMap: orm,
      metalnessMap: orm,
      roughness: 1,
      metalness: 1,
      envMap,
      envMapIntensity: 0.8,
    }),
    textures: [map, orm],
  };
}

/** Le verre n'ajoute que son reflet : l'écran dessous reste intact. */
export function createGlass(): ShaderMaterial {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    // Fusion « écran » : c + fond x (1 - c). Un gris clair reste gris clair.
    blending: CustomBlending,
    blendSrc: OneMinusDstColorFactor,
    blendDst: OneFactor,
    blendSrcAlpha: ZeroFactor,
    blendDstAlpha: OneFactor,
    toneMapped: false,
    vertexShader: /* glsl */ `
varying vec3 vMonde, vNormale;
void main() {
  vec4 monde = modelMatrix * vec4(position, 1.0);
  vMonde = monde.xyz;
  vNormale = mat3(modelMatrix) * normal;
  gl_Position = projectionMatrix * viewMatrix * monde;
}`,
    fragmentShader: /* glsl */ `
varying vec3 vMonde, vNormale;
${studioGlsl()}
void main() {
  vec3 n = normalize(vNormale);
  vec3 vue = normalize(vMonde - cameraPosition);
  float rasant = 1.0 - clamp(-dot(vue, n), 0.0, 1.0);
  float fresnel = 0.024 + 0.18 * pow(rasant, 5.0);
  vec3 c = studio(reflect(vue, n)) * fresnel;
  // Biseau plus fin qu'un pixel : son reflet scintillerait, il s'efface.
  c *= 1.0 - smoothstep(0.04, 0.3, length(fwidth(n)));
  // Plafond doux : un reflet ne cache jamais le texte.
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
  gl_FragColor.rgb = 0.07 * (1.0 - exp(-gl_FragColor.rgb * 4.0));
}`,
  });
}

/** Ombre douce posée sous le pied. */
export function createContactShadow(): ShaderMaterial {
  return new ShaderMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    vertexShader: /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: /* glsl */ `
varying vec2 vUv;
void main() {
  float r = length(vUv * 2.0 - 1.0);
  float a = 0.62 * pow(smoothstep(1.0, 0.0, r), 1.6);
  gl_FragColor = vec4(0.0015, 0.003, 0.010, a);
  #include <colorspace_fragment>
}`,
  });
}
