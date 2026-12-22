import { Box3, Color, Group, Mesh, ShaderMaterial, Vector3, type Object3D, type PerspectiveCamera } from "three";
import { LINK_WIDTH, createLinks } from "../links";
import { LOGOS, bendLink, createLogoRing, stopAtLogo } from "../logo-ring";
import { ramp, settle } from "../track";
import type { Stage, StoryScene } from "../types";
import { LEVELS, behind } from "../world";
import { createAdsPose } from "./ads-pose";
import { EDGE, HANDOVER } from "./handover";
import { placeDevice } from "./place";

/**
 * Scène 5 : le téléphone monte en se retournant, son écran passe aux pubs, la
 * courbe se dessine. La sphère est venue se loger derrière lui : de là, un fil
 * part vers chacun des six logos, qui font une ronde lente autour de lui.
 */

/** Moments : les fils partent, les logos naissent au bout, la courbe monte. */
/**
 * Les liens sortent du téléphone, et la courbe se dessine. Sur ordinateur, les
 * logos ont déjà leur taille quand le téléphone se pose.
 */
const DRAW = {
  landscape: { links: [5.62, 5.9], delay: 0.02 },
  portrait: { links: [5.68, 6.0], delay: 0.03 },
  curve: [6.0, 6.9],
} as const;

/**
 * La courbe. Les deux images du tableau de bord ne diffèrent que par elle : on
 * découvre l'image complète de gauche à droite, au ras de l'écran.
 */
function createReveal(source: Mesh) {
  const uniforms = {
    uImage: { value: null as unknown },
    uReveal: { value: 0 },
    uTip: { value: new Color("#43eda0") },
  };
  const material = new ShaderMaterial({
    name: "courbe",
    uniforms,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -4,
    toneMapped: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = vec2(uv.x, 1.0 - uv.y);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uImage;
      uniform float uReveal;
      varying vec2 vUv;
      void main() {
        float shown = smoothstep(uReveal, uReveal - 0.02, vUv.x);
        if (shown <= 0.0) discard;
        gl_FragColor = vec4(texture2D(uImage, vUv).rgb, shown);
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new Mesh(source.geometry, material);
  mesh.name = "courbe";
  return { mesh, uniforms, material };
}

/** Air sous le bas de l'image, en pixels, pour un téléphone qui attend d'entrer. */
const BELOW = 32;

const box = new Box3();
const corner = new Vector3();

/**
 * De combien descendre un appareil pour qu'il soit tout entier sous le bas de
 * l'image, halo compris. 0 s'il y est déjà.
 */
function sinkBelow(object: Object3D, camera: PerspectiveCamera, height: number) {
  object.updateMatrixWorld(true);
  box.setFromObject(object);
  let top = Infinity;
  for (let k = 0; k < 8; k++) {
    corner.set(
      k & 1 ? box.max.x : box.min.x,
      k & 2 ? box.max.y : box.min.y,
      k & 4 ? box.max.z : box.min.z
    );
    corner.project(camera);
    top = Math.min(top, ((1 - corner.y) / 2) * height);
  }
  const limit = height + BELOW;
  if (top >= limit) return 0;
  // Pixels par unité, à la hauteur du haut de l'appareil.
  corner.set(object.position.x, box.max.y, object.position.z).project(camera);
  const y0 = ((1 - corner.y) / 2) * height;
  corner.set(object.position.x, box.max.y + 1, object.position.z).project(camera);
  const perUnit = y0 - ((1 - corner.y) / 2) * height;
  return perUnit > 0 ? (limit - top) / perUnit : 0;
}

const center = new Vector3();
const side = new Vector3();

/**
 * Part d'un logo (largeur et hauteur en unités de scène) qui est dans l'image,
 * de 0 (dehors, ou à peine un liseré) à 1 (entier dedans).
 */
function partInFrame(
  at: Vector3,
  [across, tall]: readonly [number, number],
  camera: PerspectiveCamera,
  width: number,
  height: number
) {
  if (across <= 0) return 0;
  center.copy(at).project(camera);
  const x = ((center.x + 1) / 2) * width;
  const y = ((1 - center.y) / 2) * height;
  side.setFromMatrixColumn(camera.matrixWorld, 1).add(at).project(camera);
  const perUnit = Math.max(Math.abs(((1 - side.y) / 2) * height - y), 1e-3);
  const [w, h] = [(across / 2) * perUnit, (tall / 2) * perUnit];
  /** Un liseré de quelques pixels ne compte pas. */
  const sliver = 3;
  const part = Math.min(
    (Math.min(x + w, width + w - x) - sliver) / (2 * w),
    (Math.min(y + h, height + h - y) - sliver) / (2 * h)
  );
  return Math.min(Math.max(part, 0), 1);
}

export function createAds(stage: Stage): StoryScene {
  const { cast, orientation, quality, locale } = stage;
  const pose = createAdsPose(orientation, stage.view);
  const draw = DRAW[orientation];
  const object = new Group();
  const links = createLinks(LOGOS.length, LINK_WIDTH);
  object.add(links.object);
  let reveal: ReturnType<typeof createReveal> | null = null;
  let images: {
    app: Parameters<NonNullable<typeof cast.phone>["setScreen"]>[0];
    board: Parameters<NonNullable<typeof cast.phone>["setScreen"]>[0];
  } | null = null;

  const heart = new Vector3(...behind(0, LEVELS[orientation].hub, -0.5));
  const bend = new Vector3();
  const source = new Vector3();
  const place = new Vector3();

  return {
    object,
    async prepare() {
      const suffix = quality === "low" ? "-mobile" : "";
      const screen = (name: string) =>
        stage.texture(`ecrans/${name}-${locale}${suffix}.webp`);
      const [app, board, drawn, ...logos] = await Promise.all([
        screen("boutique-appli"),
        screen("dashboard-pubs-sans-courbe"),
        screen("dashboard-pubs"),
        ...LOGOS.map((name) => stage.texture(`logos/${name}.webp`)),
      ]);
      const phone = cast.phone?.object.getObjectByName("ecran");
      if (phone instanceof Mesh) {
        reveal = createReveal(phone);
        reveal.uniforms.uImage.value = drawn;
        phone.parent!.add(reveal.mesh);
        await stage.renderer.compileAsync(reveal.mesh, stage.camera, stage.scene);
      }
      images = { app, board };
      cast.logos = createLogoRing(logos);
      // L'onde de choc reprend ces logos : ils vivent à la racine de la scène.
      stage.scene.add(cast.logos.object);
    },
    update({ at, time, shot }) {
      object.visible = at >= HANDOVER.ads && at < HANDOVER.network;
      const { phone, logos } = cast;
      if (reveal) {
        const drawn = ramp(at, DRAW.curve[0], DRAW.curve[1]);
        reveal.uniforms.uReveal.value = drawn * 1.02;
        reveal.mesh.visible = drawn > 0 && object.visible;
      }
      if (!object.visible) return;

      // Les fils partent de derrière le téléphone : leur départ le suit tant
      // qu'il monte, et rejoint la sphère quand il est en place.
      source.copy(heart);
      if (phone && images) {
        const { place: rest, lift, spin, shown, low } = pose.phone(at, time);
        placeDevice(phone, rest, { lift, spin });
        // Tant qu'il ne monte pas, il reste tout entier sous l'image : il entre
        // en continu, sans qu'un bout n'apparaisse d'un coup en bas.
        const sink =
          shown < 1 ? sinkBelow(phone.object, stage.camera, stage.view.height) * (1 - shown) : 0;
        phone.object.position.y -= sink;
        source.y += low - sink;
        phone.setScreenMix(images.app, images.board, ramp(at, 5.5, 5.56));
        phone.setGlow(EDGE);
      }

      links.setTime(time);
      if (!logos) return;
      LOGOS.forEach((_, i) => {
        const delay = i * draw.delay;
        const grow = settle(at, draw.links[0] + delay, draw.links[1] + delay, 2);
        pose.spot(i, at, time, place).lerp(source, 1 - grow);
        // Il contourne le téléphone par l'arrière.
        place.z += 0.9 * Math.sin(Math.PI * grow);
        // Le fil et son logo apparaissent ensemble : jamais de fil qui pend
        // sans logo au bout, ni de point lumineux seul.
        const born = ramp(grow, 0.45, 0.95);
        const size = pose.logo * born;
        logos.set(i, place, size, shot.turn);
        // Un fil n'est visible que si son logo l'est : celui qui entre par
        // un bord de l'image apparaît avec lui.
        const { width, height } = stage.view;
        const extent = [logos.widthOf(i) * size, logos.heightOf(i) * size] as const;
        const seen = partInFrame(place, extent, stage.camera, width, height);
        bendLink(source, place, bend);
        stopAtLogo(place, bend, size);
        links.set(i, source, bend, place, grow > 0 ? 1 : 0, born * seen);
      });
    },
    dispose() {
      links.dispose();
      reveal?.material.dispose();
      cast.logos?.object.removeFromParent();
      cast.logos?.dispose();
    },
  };
}
