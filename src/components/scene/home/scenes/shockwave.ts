import {
  AdditiveBlending,
  Color,
  Group,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Vector3,
} from "three";
import { NEON } from "../../sphere/palette";
import { createLinks } from "../links";
import { LOGOS, stopAtLogo } from "../logo-ring";
import { ramp, rush, settle, type Triple } from "../track";
import type { Orientation, Stage, StoryScene } from "../types";
import { LEVEL, PLACES, behind } from "../world";
import { HANDOVER } from "./handover";
import { placeDevice } from "./place";

/**
 * Scène 6, en ébauche : la sphère se charge, l'onde part, tout le réseau se
 * relie, puis tout est aspiré dans la sphère.
 */

/** L'onde part, traverse l'image, puis tout se rétracte. */
const BLAST = { from: 9.52, to: 9.9 } as const;
const PULL = { from: 10, to: 10.42 } as const;

/** Les logos autour du téléphone, vus de face (x, y). */
const SPOTS: Record<Orientation, (readonly [number, number])[]> = {
  landscape: [
    [1.62, 1.5],
    [4.5, 1.45],
    [1.5, -0.1],
    [4.75, 0],
    [1.62, -1.65],
    [4.5, -1.55],
  ],
  portrait: [
    [-1.5, -1.9],
    [1.5, -1.9],
    [-1.6, -2.95],
    [1.6, -2.95],
    [-1.5, -4],
    [1.5, -4],
  ],
};

/** Front de l'onde : un anneau de lumière et un éclair bref au centre. */
function createFront() {
  const uniforms = {
    uRadius: { value: 0 },
    uForce: { value: 0 },
    uFlash: { value: 0 },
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
      uniform vec3 uBlue;
      uniform vec3 uViolet;
      varying vec2 vAt;
      void main() {
        float away = length(vAt);
        float gap = away - uRadius;
        // Bord franc devant, traînée derrière.
        float front = exp(-gap * gap * (gap > 0.0 ? 60.0 : 3.5));
        float line = exp(-gap * gap * 260.0);
        float burst = exp(-away * away * 0.16) * uFlash;
        vec3 light = mix(uBlue, uViolet, smoothstep(0.0, 1.4, -gap)) * front * 0.55 * uForce
          + vec3(0.9, 0.96, 1.0) * (line * 0.8 * uForce + burst);
        gl_FragColor = vec4(light, 1.0);
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new Mesh(new PlaneGeometry(40, 40), material);
  mesh.renderOrder = 20;
  mesh.frustumCulled = false;
  return { mesh, uniforms };
}

export function createShockwave(stage: Stage): StoryScene {
  const { cast, orientation } = stage;
  const { network } = PLACES[orientation];
  const spots = SPOTS[orientation];
  const object = new Group();
  const links = createLinks(LOGOS.length + 2, 0.08);
  const front = createFront();
  object.add(links.object, front.mesh);

  const hub = new Vector3(...behind(0, LEVEL.hub));
  front.mesh.position.copy(hub);
  front.mesh.rotation.y = Math.PI;
  const to = new Vector3();
  const bend = new Vector3();
  const phone = new Vector3(...network.phone.at);

  /** Aspire un point vers la sphère, puis le rend minuscule. */
  const pulled = (at: Triple, pull: number): Triple => [
    at[0] + (hub.x - at[0]) * pull,
    at[1] + (hub.y - at[1]) * pull,
    at[2] + (hub.z - at[2]) * pull,
  ];

  return {
    object,
    async prepare() {},
    update({ at, time, shot }) {
      object.visible = at >= HANDOVER.network && at < PULL.to;
      if (!object.visible) return;
      const rise = -3.4 * (1 - settle(at, HANDOVER.network, 9.4, 2));
      const radius = 9 * settle(at, BLAST.from, BLAST.to, 1.7);
      const pull = rush(at, PULL.from, PULL.to, 2.4);
      const left = 1 - rush(at, PULL.from + 0.06, PULL.to - 0.03, 2.2);

      /** Coup reçu au passage du front, puis retour au calme. */
      const hit = (distance: number) => {
        const since = radius - distance;
        return since <= 0 ? 0 : Math.exp(-since * 0.9) * Math.min(since * 4, 1);
      };

      const spread = [network.computer, network.phone] as const;
      [cast.computer, cast.phone].forEach((device, i) => {
        if (!device) return;
        const { at: rest, scale, turn } = spread[i];
        // L'ordinateur attend déjà à sa place ; le téléphone arrive par le bas.
        const lift = i === 0 ? rise * 0.35 : rise;
        const side = Math.sign(hub.x - rest[0]) || 1;
        const away = Math.hypot(rest[0] - hub.x, rest[1] - hub.y);
        const shock = at < BLAST.from ? 0 : hit(away * 0.7);
        const spot = pulled([rest[0], rest[1] + lift, rest[2]], pull);
        placeDevice(
          device,
          { at: [spot[0] - side * shock * 0.3, spot[1], spot[2]], scale, turn },
          { spin: Math.PI + side * shock * 0.22 + pull * 1.4, size: left }
        );
        device.setGlow(Math.min(1, 0.35 + ramp(radius, away * 0.5, away) * 0.65));
        // Le lien arrive dans le dos de l'appareil, pas sur son écran.
        to.set(spot[0], spot[1], spot[2] + 0.9 * left);
        bend.lerpVectors(hub, to, 0.5).setY(hub.y + (to.y - hub.y) * 0.5 - 0.6 * left);
        links.set(i, hub, bend, to, ramp(radius, 0.2, away));
      });

      spots.forEach(([x, y], i) => {
        const rest = behind(x, LEVEL.hub + y, 0.2);
        const away = Math.hypot(x, y);
        const shock = at < BLAST.from ? 0 : hit(away);
        const spot = pulled([rest[0], rest[1] + rise, rest[2]], pull);
        to.set(...spot);
        bend.set(to.x - hub.x, to.y - hub.y, 0).normalize().multiplyScalar(shock * 0.35);
        to.add(bend);
        const size = left * (1 + shock * 0.25);
        cast.logos?.set(i, to, size, shot.turn);
        const source = phone.clone().setY(phone.y + rise).lerp(hub, pull);
        bend.lerpVectors(source, to, 0.5).setZ(hub.z + 0.4);
        stopAtLogo(to, bend, size);
        links.set(i + 2, source, bend, to, ramp(radius, away * 0.6, away));
      });

      links.setTime(time);
      links.object.visible = at >= BLAST.from && left > 0.15;
      front.mesh.visible = at >= BLAST.from && at < 10.02;
      front.uniforms.uRadius.value = radius;
      front.uniforms.uForce.value = 1 - ramp(at, BLAST.to - 0.14, 10.02);
      // Un seul éclair, bref.
      front.uniforms.uFlash.value = 0.5 * (1 - settle(at, BLAST.from, BLAST.from + 0.16, 2));
    },
    dispose() {
      links.dispose();
      front.mesh.geometry.dispose();
      (front.mesh.material as ShaderMaterial).dispose();
    },
  };
}
