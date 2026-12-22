import { Color, ShaderMaterial, SRGBColorSpace, NoColorSpace, type Texture } from "three";

export interface Screen {
  material: ShaderMaterial;
  set(texture: Texture | null): void;
  mix(a: Texture | null, b: Texture | null, t: number): void;
  scroll(a: Texture | null, b: Texture | null, t: number): void;
}

/** Écran éteint : presque noir, un soupçon de bleu. */
const ETEINT = "#05070c";

/**
 * L'écran affiche l'image telle quelle : pas d'éclairage, pas de tone mapping.
 * Les textures suivent la convention de Three.js (`flipY` vrai). Une texture
 * avec `flipY` faux (ImageBitmap, glTF) est remise à l'endroit.
 */
export function createScreen(): Screen {
  const uniforms = {
    uA: { value: null as Texture | null },
    uB: { value: null as Texture | null },
    // x : image présente ; y : image à retourner.
    uEtatA: { value: [0, 0] },
    uEtatB: { value: [0, 0] },
    uMix: { value: 0 },
    uDefile: { value: 0 },
    uEteint: { value: new Color(ETEINT) },
  };
  const material = new ShaderMaterial({
    uniforms,
    toneMapped: false,
    vertexShader: /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
    fragmentShader: /* glsl */ `
uniform sampler2D uA, uB;
uniform vec2 uEtatA, uEtatB;
uniform float uMix, uDefile;
uniform vec3 uEteint;
varying vec2 vUv;
vec3 lit(sampler2D t, vec2 etat, vec2 uv) {
  if (etat.x < 0.5) return uEteint;
  vec4 c = texture2D(t, vec2(uv.x, mix(uv.y, 1.0 - uv.y, etat.y)));
  return mix(uEteint, c.rgb, c.a);
}
void main() {
  vec3 c;
  if (uDefile > 0.0) {
    // B suit A, comme la suite de la même page. Les deux images sont lues
    // partout, chacune prolongée par son bord : les mipmaps restent justes à la
    // jointure, et elle est lissée sur un pixel.
    vec2 bas = vec2(0.0, uDefile);
    float suite = clamp((uDefile - vUv.y) / fwidth(vUv.y) + 0.5, 0.0, 1.0);
    c = mix(lit(uA, uEtatA, vUv - bas), lit(uB, uEtatB, vUv - bas + vec2(0.0, 1.0)), suite);
  } else {
    c = uMix <= 0.0 ? lit(uA, uEtatA, vUv)
      : uMix >= 1.0 ? lit(uB, uEtatB, vUv)
      // Fondu en valeurs d'affichage : régulier à l'œil, sans creux ni flash.
      : pow(mix(pow(lit(uA, uEtatA, vUv), vec3(1.0 / 2.2)), pow(lit(uB, uEtatB, vUv), vec3(1.0 / 2.2)), uMix), vec3(2.2));
  }
  gl_FragColor = vec4(c, 1.0);
  #include <colorspace_fragment>
}`,
  });

  function branche(
    image: { value: Texture | null },
    etat: { value: number[] },
    texture: Texture | null
  ) {
    if (texture && image.value !== texture) {
      // Réglages utiles à la netteté, posés avant l'envoi au GPU.
      if (texture.colorSpace === NoColorSpace) texture.colorSpace = SRGBColorSpace;
      texture.anisotropy = Math.max(texture.anisotropy, 8);
    }
    image.value = texture;
    etat.value = [texture ? 1 : 0, texture && !texture.flipY ? 1 : 0];
  }

  return {
    material,
    set(texture) {
      branche(uniforms.uA, uniforms.uEtatA, texture);
      uniforms.uMix.value = 0;
      uniforms.uDefile.value = 0;
    },
    mix(a, b, t) {
      branche(uniforms.uA, uniforms.uEtatA, a);
      branche(uniforms.uB, uniforms.uEtatB, b);
      uniforms.uMix.value = Math.min(Math.max(t, 0), 1);
      uniforms.uDefile.value = 0;
    },
    scroll(a, b, t) {
      branche(uniforms.uA, uniforms.uEtatA, a);
      branche(uniforms.uB, uniforms.uEtatB, b);
      uniforms.uDefile.value = Math.min(Math.max(t, 0), 1);
      uniforms.uMix.value = 0;
    },
  };
}
