import {
  CanvasTexture,
  LinearFilter,
  Mesh,
  SRGBColorSpace,
  ShaderMaterial,
  Vector3,
  Vector4,
  type PlaneGeometry,
  type Texture,
} from "three";

/**
 * Un panneau du CRM : son image, et un peu de vie. Un reflet passe, une case
 * s'allume quand un produit s'y pose, le stock se remplit, le compteur avance.
 * Rien n'est écrit ici : tout part des images de `public/scene/ecrans/`.
 */
export type Feature = "slots" | "bar" | "counter";

/**
 * Marge invisible de chaque image de panneau (part de sa largeur et de sa
 * hauteur, de chaque côté) : tout ce qui dépasse 2 % d'opacité, liseré et halo
 * compris, est à l'intérieur.
 */
export const PANEL_INSET: Record<Feature, readonly [x: number, y: number]> = {
  slots: [0.017, 0.021],
  counter: [0.025, 0.041],
  bar: [0.025, 0.041],
};

export interface Panel {
  mesh: Mesh<PlaneGeometry, ShaderMaterial>;
  /** Opacité, et reflet : sa place en travers du panneau, de 0 à 1. */
  set(opacity: number, sheen: number): void;
  /** Case `i` : image pleine, et lueur d'atterrissage. */
  setSlot(i: number, filled: number, glow: number): void;
  setBar(fill: number): void;
  /** 0 : « 1 ». 1 : le chiffre de l'image. */
  setCounter(value: number): void;
  dispose(): void;
}

/** Cotes lues dans les images, de 0 à 1 ; mêmes valeurs en FR et EN. */
const SLOTS = [0.2793, 0.5, 0.7207].map((y) => new Vector4(0.0889, y, 0.137, 0.1701));
const BAR = { box: new Vector4(0.3917, 0.7294, 0.4861, 0.0423), full: 0.7997, track: 0.84 };
const DIGIT = new Vector4(0.118, 0.45, 0.146, 0.33);

/**
 * Tracé du « 1 » de Gabarito 800, la police des images des panneaux (glyphe lu
 * dans `@fontsource/gabarito`, 1000 unités par cadratin, axe y vers le haut) :
 * le site ne charge pas cette police.
 */
const ONE = {
  path: "M143 460Q126 451 104 445Q66 434 20 434V586Q55 586 88 597.5Q121 609 145 630.5Q169 652 178 681H306V0H143Z",
  tall: 681,
};

/** Le « 1 » qui précède le « 2 » de l'image, dans la même police. */
function drawOne(): CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 210;
  canvas.height = 297;
  const context = canvas.getContext("2d")!;
  // Le chiffre de l'image fait 275 px de haut, posé à 11 px du bas.
  const scale = 275 / ONE.tall;
  context.setTransform(scale, 0, 0, -scale, 18, 286);
  context.fillStyle = "white";
  context.fill(new Path2D(ONE.path));
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.flipY = false;
  texture.generateMipmaps = false;
  texture.minFilter = LinearFilter;
  return texture;
}

const FRAGMENT = /* glsl */ `
  uniform sampler2D uMap;
  uniform float uOpacity;
  uniform float uSheen;
  uniform float uAspect;
  varying vec2 vAt;

  #ifdef SLOTS
    uniform sampler2D uEmptyMap;
    uniform vec4 uSlots[3];
    uniform vec3 uFilled;
    uniform vec3 uGlow;
  #endif
  #ifdef BAR
    uniform vec4 uBar;
    uniform float uTrack;
    uniform float uFill;
  #endif
  #ifdef COUNTER
    uniform sampler2D uOne;
    uniform vec4 uDigit;
    uniform float uCount;
  #endif

  void main() {
    vec4 color = texture2D(uMap, vAt);
    // Finesse de lecture imposée : sans elle, un trait naît au bord des zones.
    vec2 dx = dFdx(vAt);
    vec2 dy = dFdy(vAt);

    #ifdef SLOTS
      // Chaque ligne a son tour : vide, puis remplie.
      vec4 empty = texture2D(uEmptyMap, vAt);
      for (int i = 0; i < 3; i++) {
        vec4 slot = uSlots[i];
        vec2 half2 = slot.zw * 0.5 * vec2(uAspect, 1.0);
        vec2 from = abs((vAt - slot.xy) * vec2(uAspect, 1.0) - half2);
        vec2 corner = from - half2 + 0.035;
        float away = length(max(corner, 0.0)) + min(max(corner.x, corner.y), 0.0) - 0.035;
        float row = step(slot.y - 0.0264, vAt.y) * step(vAt.y, slot.y + slot.w + 0.0242);
        color = mix(color, empty, row * (1.0 - uFilled[i]));
        float ring = exp(-away * away * 9000.0) + 0.55 * exp(-max(away, 0.0) * 46.0) * step(0.0, away);
        vec3 light = vec3(0.18, 0.79, 1.0);
        color.rgb += light * ring * uGlow[i] * color.a;
        color.rgb += light * 0.22 * smoothstep(0.004, -0.004, away) * uGlow[i];
      }
    #endif

    #ifdef BAR
      vec2 inBar = (vAt - uBar.xy) / uBar.zw;
      if (inBar.x > 0.0 && inBar.x < 1.0 && inBar.y > 0.0 && inBar.y < 1.0) {
        // Au-delà du bout, rond comme celui de l'image : la piste vide.
        float radius = uBar.w * 0.5;
        float tip = uFill - radius / uAspect;
        vec2 from = vec2(max(vAt.x - tip, 0.0) * uAspect, vAt.y - uBar.y - radius);
        float beyond = smoothstep(-0.003, 0.003, length(from) - radius * 0.92);
        float out2 = step(tip, vAt.x) * beyond;
        vec4 track = textureGrad(uMap, vec2(uTrack, vAt.y), dx, dy);
        color = mix(color, track, out2 * step(vAt.x, uTrack));
      }
    #endif

    #ifdef COUNTER
      vec2 digit = (vAt - uDigit.xy) / uDigit.zw;
      if (digit.x > 0.0 && digit.x < 1.0 && digit.y > 0.0 && digit.y < 1.0 && uCount < 1.0) {
        vec4 bare = textureGrad(uMap, vec2(uDigit.x, vAt.y), dx, dy);
        float down = digit.y + uCount - 1.0;
        vec4 next = textureGrad(uMap, vec2(vAt.x, uDigit.y + down * uDigit.w), dx, dy);
        float white = down > 0.0 ? smoothstep(0.22, 0.9, min(next.r, next.g)) : 0.0;
        float gone = digit.y + uCount;
        if (gone < 1.0) white = max(white, texture2D(uOne, vec2(digit.x, gone)).a);
        // Le rouleau s'efface en haut et en bas de la fenêtre.
        float soft = smoothstep(0.0, 0.1, digit.y) * smoothstep(1.0, 0.9, digit.y);
        color = mix(bare, vec4(1.0), white * mix(1.0, soft, smoothstep(0.0, 0.1, uCount) * smoothstep(1.0, 0.9, uCount)));
      }
    #endif

    // Le reflet : une bande claire, en biais, qui traverse le verre.
    float band = (vAt.x * uAspect - vAt.y * 0.45) / (uAspect + 0.45) + 0.2 - uSheen * 1.5;
    color.rgb += vec3(0.5, 0.7, 1.0) * exp(-band * band * 130.0) * 0.17 * color.a * step(0.5, color.a);

    gl_FragColor = vec4(color.rgb, color.a * uOpacity);
    #include <colorspace_fragment>
  }
`;

export function createPanel(
  geometry: PlaneGeometry,
  map: Texture,
  size: readonly [number, number],
  feature: Feature,
  empty?: Texture
): Panel {
  const one = feature === "counter" ? drawOne() : null;
  const uniforms = {
    uMap: { value: map },
    uOpacity: { value: 1 },
    uSheen: { value: 0 },
    uAspect: { value: size[0] / size[1] },
    uEmptyMap: { value: empty ?? null },
    uSlots: { value: SLOTS },
    uFilled: { value: new Vector3() },
    uGlow: { value: new Vector3() },
    uBar: { value: BAR.box },
    uTrack: { value: BAR.track },
    uFill: { value: BAR.full },
    uOne: { value: one },
    uDigit: { value: DIGIT },
    uCount: { value: 1 },
  };
  const material = new ShaderMaterial({
    name: `panneau-${feature}`,
    defines: { [feature.toUpperCase()]: "" },
    uniforms,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    vertexShader: /* glsl */ `
      varying vec2 vAt;
      void main() {
        vAt = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: FRAGMENT,
  });
  const mesh = new Mesh(geometry, material);
  mesh.name = material.name;
  mesh.scale.set(size[0], size[1], 1);
  mesh.renderOrder = 3;

  return {
    mesh,
    set(opacity, sheen) {
      mesh.visible = opacity > 0;
      uniforms.uOpacity.value = opacity;
      uniforms.uSheen.value = sheen;
    },
    setSlot(i, filled, glow) {
      uniforms.uFilled.value.setComponent(i, filled);
      uniforms.uGlow.value.setComponent(i, glow);
    },
    setBar(fill) {
      uniforms.uFill.value = BAR.box.x + (BAR.full - BAR.box.x) * fill;
    },
    setCounter(value) {
      uniforms.uCount.value = value;
    },
    dispose() {
      material.dispose();
      one?.dispose();
    },
  };
}
