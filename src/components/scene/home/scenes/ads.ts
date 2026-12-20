import { Color, Group, Mesh, ShaderMaterial, Vector3 } from "three";
import { createLinks } from "../links";
import { LOGOS, createLogoRing, stopAtLogo } from "../logo-ring";
import { ramp, settle } from "../track";
import type { Orientation, Stage, StoryScene } from "../types";
import { PLACES, behind } from "../world";
import { HANDOVER } from "./handover";
import { placeDevice } from "./place";

/**
 * Scène 5, en ébauche : le téléphone descend avec la caméra et fait un tour sur
 * lui-même, son écran passe aux pubs, la courbe se dessine. Du milieu du
 * téléphone, des fils partent vers les six logos, qui tournent avec lui.
 */

/** L'anneau des logos, incliné autour du téléphone. */
interface Ring {
  x: number;
  y: number;
  z: number;
  logo: number;
  /** Place du premier logo, en sixièmes de tour. */
  start: number;
}

const RING: Record<Orientation, Ring> = {
  landscape: { x: 2.7, y: 1.75, z: 0.7, logo: 1, start: 0 },
  portrait: { x: 1.66, y: 2.62, z: 0.6, logo: 0.86, start: 0.5 },
};

/** Un anneau aux flancs droits : aucun logo ne passe devant le téléphone. */
const flank = (wave: number) => Math.sign(wave) * Math.sqrt(Math.abs(wave));

/** Moments : les fils partent, les logos naissent au bout, la courbe monte. */
const DRAW = { links: [7.35, 7.85], curve: [7.4, 8.2] } as const;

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

export function createAds(stage: Stage): StoryScene {
  const { cast, orientation, quality, locale } = stage;
  const { at: center, scale: phoneScale } = PLACES[orientation].ads;
  const ring = RING[orientation];
  /** Hauteur d'où part le téléphone, juste sous l'image. */
  const entry = orientation === "portrait" ? -2.8 : 1.9;
  const object = new Group();
  const links = createLinks(LOGOS.length, 0.07);
  object.add(links.object);
  let reveal: ReturnType<typeof createReveal> | null = null;
  let images: {
    app: Parameters<NonNullable<typeof cast.phone>["setScreen"]>[0];
    board: Parameters<NonNullable<typeof cast.phone>["setScreen"]>[0];
  } | null = null;

  const heart = new Vector3(...behind(0, center[1], -0.12));
  const bend = new Vector3();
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
        reveal.mesh.visible = drawn > 0;
      }
      if (phone && images) {
        const { app, board } = images;
        const mix = ramp(at, 7.02, 7.1);
        phone.setScreenMix(app, board, at < HANDOVER.ads ? 0 : mix);
      }
      if (!object.visible) return;

      if (phone) {
        // Il entre par le bas, puis descend avec la caméra en tournant.
        const above = entry * (1 - ramp(at, 6.5, 7.4));
        placeDevice(
          phone,
          { at: center, scale: phoneScale, turn: 0 },
          {
            lift: above + 0.035 * Math.sin(time * 1.1),
            spin: Math.PI * (1 + 2 * ramp(at, 6.6, 7.45)),
          }
        );
        phone.setGlow(1);
      }

      links.setTime(time);
      if (!logos) return;
      LOGOS.forEach((_, i) => {
        const delay = i * 0.035;
        const grow = settle(at, DRAW.links[0] + delay, DRAW.links[1] + delay, 2);
        const angle = ((i + ring.start) / LOGOS.length) * Math.PI * 2 + (at - 8) * 0.34;
        place
          .set(
            ...behind(
              flank(Math.cos(angle)) * ring.x,
              center[1] + flank(Math.sin(angle)) * ring.y,
              -Math.sin(angle) * ring.z
            )
          )
          .lerp(heart, 1 - grow);
        const size = ring.logo * ramp(grow, 0.5, 1);
        logos.set(i, place, size, shot.turn);
        bend.set(
          heart.x + (place.x - heart.x) * 0.45,
          heart.y + (place.y - heart.y) * 0.9,
          heart.z + 0.5
        );
        stopAtLogo(place, bend, size);
        links.set(i, heart, bend, place, grow > 0 ? 1 : 0);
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
