import {
  Mesh,
  MeshBasicMaterial,
  ShaderMaterial,
  Vector3,
  Vector4,
  type BufferGeometry,
  type Texture,
} from "three";
import { createCardGeometry } from "./assets";
import { createRelief } from "./relief";

/** Écran de l'ordinateur, en unités de scène (voir `devices/`). */
const SCREEN = { width: 5.1, height: 3.1875 } as const;

/** Zone d'une image : coin haut gauche, largeur et hauteur, de 0 à 1. */
type Zone = readonly [x: number, y: number, width: number, height: number];

/** Cotes de `public/scene/ecrans/manifeste.json`, identiques en FR et EN. */
export const PRODUCTS = [
  { name: "produit-lampe", zone: [0.1444, 0.53, 0.0758, 0.295], depth: 1 },
  { name: "produit-vase", zone: [0.4323, 0.54, 0.1353, 0.2775], depth: 0.9 },
  { name: "produit-tasse", zone: [0.7217, 0.5912, 0.192, 0.1987], depth: 0.3 },
] as const satisfies readonly { name: string; zone: Zone; depth: number }[];

/** La pastille « Panier · 2 » de la boutique. */
export const CART_ZONE: Zone = [0.858, 0.0325, 0.105, 0.065];

/** Centre d'une zone de l'écran, dans le repère de l'ordinateur. */
export const onScreen = ([x, y, width, height]: Zone) =>
  new Vector3(
    (x + width / 2 - 0.5) * SCREEN.width,
    (0.5 - y - height / 2) * SCREEN.height,
    0
  );

export interface Product {
  mesh: Mesh<BufferGeometry, MeshBasicMaterial>;
  /** Posé sur l'écran : efface le produit imprimé, puis reçoit son ombre. */
  patch: ReturnType<typeof createPatch>;
  /** Centre et hauteur du produit dans l'image de l'écran. */
  home: Vector3;
  height: number;
  aspect: number;
  dispose(): void;
}

/**
 * Le produit est peint dans l'image de l'écran. Quand il en sort, sa place doit
 * être vide : elle est repeinte avec le fond de la carte, pris à gauche et à
 * droite de lui, puis l'ombre du produit s'y pose.
 */
export function createPatch(
  screen: Texture,
  product: Texture,
  zone: Zone,
  /** Marge autour du produit : ce qu'il faut pour couvrir aussi son ombre. */
  pad = { x: 0.022, top: 0.008, bottom: 0.022 }
) {
  const [x, y, width, height] = zone;
  const box = new Vector4(
    x - pad.x,
    y - pad.top,
    width + 2 * pad.x,
    height + pad.top + pad.bottom
  );
  const uniforms = {
    uScreen: { value: screen },
    uProduct: { value: product },
    uBox: { value: box },
    uZone: { value: new Vector4(...zone) },
    uEmpty: { value: 0 },
    uLift: { value: 0 },
    uShade: { value: 0 },
  };
  const material = new ShaderMaterial({
    name: "place-vide",
    uniforms,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -4,
    toneMapped: false,
    vertexShader: /* glsl */ `
      varying vec2 vAt;
      void main() {
        vAt = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uScreen;
      uniform sampler2D uProduct;
      uniform vec4 uBox;
      uniform vec4 uZone;
      uniform float uEmpty;
      uniform float uLift;
      uniform float uShade;
      varying vec2 vAt;

      void main() {
        vec2 at = uBox.xy + vAt * uBox.zw;
        vec3 left = texture2D(uScreen, vec2(uBox.x, at.y)).rgb;
        vec3 right = texture2D(uScreen, vec2(uBox.x + uBox.z, at.y)).rgb;
        vec3 color = mix(left, right, smoothstep(0.0, 1.0, vAt.x));
        // L'ombre s'éloigne et s'adoucit quand le produit s'écarte de l'écran.
        vec2 from = (at - vec2(0.012, 0.03) * uLift - uZone.xy) / uZone.zw;
        float shade = textureLod(uProduct, clamp(from, 0.0, 1.0), 4.0 + 1.5 * uLift).a;
        vec2 inside = smoothstep(vec2(-0.12), vec2(0.06), from) * smoothstep(vec2(1.12), vec2(0.94), from);
        color *= 1.0 - 0.42 * shade * inside.x * inside.y * uShade;
        vec2 rim = smoothstep(vec2(0.0), vec2(0.08), vAt) * smoothstep(vec2(1.0), vec2(0.92), vAt);
        gl_FragColor = vec4(color, uEmpty * rim.x * rim.y);
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new Mesh(createCardGeometry(), material);
  mesh.name = "place-vide";
  mesh.position.copy(onScreen([box.x, box.y, box.z, box.w])).setZ(0.004);
  mesh.scale.set(box.z * SCREEN.width, box.w * SCREEN.height, 1);
  mesh.renderOrder = 1;
  return { mesh, uniforms };
}

export function createProduct(
  screen: Texture,
  texture: Texture,
  { zone, depth }: (typeof PRODUCTS)[number]
): Product {
  const { width, height } = texture.image as ImageBitmap;
  const mesh = new Mesh(
    createRelief(texture, depth),
    new MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false })
  );
  mesh.renderOrder = 6;
  const patch = createPatch(screen, texture, zone);
  return {
    mesh,
    patch,
    home: onScreen(zone),
    height: zone[3] * SCREEN.height,
    aspect: width / height,
    dispose() {
      mesh.geometry.dispose();
      mesh.material.dispose();
      patch.mesh.removeFromParent();
      patch.mesh.geometry.dispose();
      (patch.mesh.material as ShaderMaterial).dispose();
    },
  };
}
