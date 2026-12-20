import { Group, Vector3, type Object3D, type Texture } from "three";
import { createFront, createStreaks, createVeil } from "../blast";
import { LINK_WIDTH, createLinks } from "../links";
import { LOGOS, bendLink, stopAtLogo } from "../logo-ring";
import { BLAST, PULL, STORY_SCREENS } from "../timeline";
import { clamp01, ramp, rush, settle } from "../track";
import type { Orientation, Stage, StoryScene } from "../types";
import { REACH, WAVE, kickOf, litBy, radiusAt, sinceHit } from "../wave";
import { LEVELS, PLACES, behind } from "../world";
import { createAdsPose } from "./ads-pose";
import { EDGE, HANDOVER } from "./handover";
import { placeDevice } from "./place";

/**
 * Scène 6. Le téléphone s'écarte et découvre la sphère, l'ordinateur monte : le
 * réseau est au complet. La sphère se contracte et aspire la lumière ; l'onde
 * part, allume tout ce qu'elle touche ; puis tout s'engouffre dans la sphère.
 */

/** Place finale de chaque logo, vu de face (x, y). Même ordre que `LOGOS`. */
const SPOTS: Record<
  Orientation,
  { logo: number; at: readonly (readonly [number, number])[] }
> = {
  landscape: {
    logo: 0.94,
    at: [[2.96, 0], [2.9, 1.4], [-1.22, 1.76], [0.22, 1.82], [-0.5, -1.78], [2.9, -1.4]],
  },
  portrait: {
    logo: 0.8,
    at: [[1.18, 1.5], [1.18, 2.75], [-1.18, 1.5], [-1.18, 2.75], [-1.26, 0.02], [1.26, 0.02]],
  },
};

/** Le réseau se met en place. */
const JOIN = { from: HANDOVER.network, to: 8.02 } as const;

/** Du milieu d'un appareil à son bord tourné vers la sphère. */
const NEAR = 0.9;

/** Demi-largeur et demi-hauteur des coques, à l'échelle 1 (voir `devices/`). */
const HULLS = { computer: [2.64, 1.684], phone: [0.664, 1.375] } as const;

/**
 * Arrête un fil net au bord d'un appareil, juste derrière sa coque : il ne
 * passe jamais sur l'écran, même appareil tourné. `from` : d'où arrive le fil.
 */
function stopAtHull(
  { position, rotation, scale }: Object3D,
  from: Vector3,
  [width, height]: readonly [number, number],
  target: Vector3
) {
  const size = Math.max(scale.x, 1e-4);
  const cos = Math.cos(rotation.y);
  const sin = Math.sin(rotation.y);
  // `from` dans le repère de l'appareil.
  const dx = from.x - position.x;
  const dz = from.z - position.z;
  const x = (cos * dx - sin * dz) / size;
  const y = (from.y - position.y) / size;
  const edge =
    0.97 *
    Math.min(width / Math.max(Math.abs(x), 1e-4), height / Math.max(Math.abs(y), 1e-4), 1);
  // Derrière l'écran : -z dans le repère de l'appareil.
  const lx = x * edge;
  const lz = -0.3;
  return target.set(
    position.x + size * (cos * lx + sin * lz),
    position.y + size * y * edge,
    position.z + size * (-sin * lx + cos * lz)
  );
}

/** Défilement très rapide : l'onde s'efface avec la fin de l'histoire. */
const GONE = STORY_SCREENS - 0.1;

/** Lumière qui reste aux écrans et aux logos quand la sphère a tout aspiré. */
const DIM = 0.5;

export function createShockwave(stage: Stage): StoryScene {
  const { cast, orientation, quality, locale } = stage;
  const { network } = PLACES[orientation];
  const spots = SPOTS[orientation];
  const pose = createAdsPose(orientation);
  const reach = REACH[orientation];
  const level = LEVELS[orientation].hub;
  const object = new Group();
  const links = createLinks(LOGOS.length + 2, LINK_WIDTH);
  const front = createFront(reach);
  const veil = createVeil();
  const streaks = createStreaks(reach);

  const hub = new Vector3(...behind(0, level));
  for (const { mesh } of [front, streaks]) {
    mesh.position.copy(hub);
    mesh.rotation.y = Math.PI;
  }
  object.add(links.object, front.mesh, streaks.mesh, veil.mesh);

  /** Du centre à l'ordinateur et au téléphone : la course de la décharge. */
  const distances = [network.computer, network.phone].map(({ at: [x, y] }) =>
    Math.hypot(x - hub.x, y - hub.y)
  );

  let screens: { site: Texture; board: Texture } | null = null;
  const source = new Vector3();
  const spot = new Vector3();
  const rest = new Vector3();
  const bend = new Vector3();
  const away = new Vector3();
  let lastWave = 0;

  // Sous la navigation, le haut de l'image s'efface sur le fond de la page :
  // le voile de la charge l'assombrit aussi, sinon une bande claire y reste.
  const backdrop = stage.renderer.domElement.parentElement;
  let shade = -1;
  const shadeBackdrop = (force: number) => {
    const value = Math.round(force * 70) / 100;
    if (value === shade || !backdrop) return;
    shade = value;
    if (value > 0) backdrop.style.setProperty("--scene-veil", String(value));
    else backdrop.style.removeProperty("--scene-veil");
  };

  return {
    object,
    async prepare() {
      const suffix = quality === "low" ? "-mobile" : "";
      const [site, board] = await Promise.all([
        stage.texture(`ecrans/boutique-ordinateur-${locale}${suffix}.webp`),
        stage.texture(`ecrans/dashboard-pubs-${locale}${suffix}.webp`),
      ]);
      screens = { site, board };
    },
    update({ at, time, wave, shot }) {
      const blasting = wave > 0 && wave < WAVE.lasts;
      object.visible = at >= HANDOVER.network && (at < PULL.to + 0.06 || (blasting && at < GONE));
      if (!object.visible) return;

      const join = ramp(at, JOIN.from, JOIN.to);
      const charge = ramp(at, BLAST.charge, BLAST.at - 0.03);
      const dark = 1 - charge * (1 - DIM);
      const radius = radiusAt(wave, reach);
      const pull = rush(at, PULL.from, PULL.to, 2.6);
      // Tout rapetisse du même pas qu'il se rapproche : rien ne se chevauche.
      const left = 1 - pull;

      /**
       * Passage du front : lumière, et poussée. `near` : du milieu de l'objet à
       * son bord le plus proche, le premier touché.
       */
      const hit = (point: Vector3, near = 0) => {
        if (wave <= 0) return { lit: 0, kick: 0 };
        away.subVectors(point, hub).setZ(0);
        const since = sinceHit(wave, away.length() - near, reach);
        return { lit: litBy(since), kick: kickOf(since) };
      };
      /** Repoussé par l'onde, puis aspiré en vrille par la sphère. */
      const move = (point: Vector3, kick: number, push: number) => {
        away.subVectors(point, hub).setZ(0).normalize();
        point.addScaledVector(away, kick * push);
        if (pull <= 0) return point;
        away.subVectors(point, hub).multiplyScalar(1 - pull);
        const swirl = -0.9 * pull;
        return point.set(
          hub.x + away.x * Math.cos(swirl) - away.y * Math.sin(swirl),
          hub.y + away.x * Math.sin(swirl) + away.y * Math.cos(swirl),
          hub.z + away.z
        );
      };

      // Le cœur des fils : derrière le téléphone, puis au centre de la sphère.
      source.copy(hub).setZ(hub.z + 0.5 * (1 - join));

      const { computer, phone, logos } = cast;
      if (computer && screens) {
        const { at: home, scale, turn } = network.computer;
        rest.set(...home);
        const { lit, kick } = hit(rest, NEAR);
        // Il monte par le bas, et finit de se poser avec le reste. Sur mobile,
        // il attend que la phrase des pubs ait disparu : il passe sous elle.
        const [drop, from] = orientation === "portrait" ? [4.6, 7.6] : [4.6, 7.52];
        rest.y -= drop * (1 - settle(at, from, JOIN.to, 2.2));
        rest.y += 0.02 * Math.sin(time * 0.8);
        move(rest, kick, 0.34);
        placeDevice(
          computer,
          { at: rest.toArray(), scale, turn },
          { spin: Math.PI - 0.16 * kick - 2.2 * pull, size: left }
        );
        const light = Math.max(dark, lit);
        computer.setScreenMix(null, screens.site, light);
        computer.setGlow(EDGE + (1 - EDGE) * lit);
        bendLink(source, rest, bend);
        stopAtHull(computer.object, bend, HULLS.computer, spot);
        bendLink(source, spot, bend);
        links.set(0, source, bend, spot, ramp(at, 7.8, 8) * ramp(left, 0.1, 0.3));
      }
      if (phone && screens) {
        const { place, lift, spin } = pose.phone(at, time);
        const { at: home, scale, turn } = network.phone;
        rest.set(place.at[0], place.at[1] + lift, place.at[2]).lerp(spot.set(...home), join);
        // Il passe devant la sphère, sans la traverser.
        rest.z -= 1.3 * Math.sin(Math.PI * join) ** 0.8;
        const { lit, kick } = hit(rest, NEAR);
        move(rest, kick, 0.3);
        const size = place.scale + (scale - place.scale) * join;
        placeDevice(
          phone,
          { at: rest.toArray(), scale: size, turn: turn * join },
          { spin: spin + (Math.PI - spin) * join + 0.2 * kick + 2.4 * pull, size: left }
        );
        phone.setScreenMix(null, screens.board, Math.max(dark, lit));
        phone.setGlow(EDGE + (1 - EDGE) * lit);
        bendLink(source, rest, bend);
        stopAtHull(phone.object, bend, HULLS.phone, spot);
        bendLink(source, spot, bend);
        links.set(1, source, bend, spot, ramp(join, 0.3, 0.6) * ramp(left, 0.1, 0.3));
      }
      distances.forEach((distance, i) =>
        links.setPulse(i, wave > 0 ? radius / distance : 9)
      );

      LOGOS.forEach((_, i) => {
        const [x, y] = spots.at[i];
        pose.spot(i, at, time, rest).lerp(spot.set(...behind(x, level + y, -0.2)), join);
        rest.y += join * 0.03 * Math.sin(time * 0.9 + i * 1.9);
        // En chemin, il laisse l'ordinateur passer devant lui.
        if (x < 0) rest.z += 1.4 * Math.sin(Math.PI * join);
        const { lit, kick } = hit(rest);
        const distance = Math.hypot(rest.x - hub.x, rest.y - hub.y);
        move(rest, kick, 0.42);
        const size = (pose.logo + (spots.logo - pose.logo) * join) * left * (1 + 0.2 * kick);
        logos?.set(i, rest, size, shot.turn, Math.max(dark, lit) ** 1.6);
        bendLink(source, rest, bend);
        // Les fils des logos de droite passent derrière le téléphone.
        bend.z += 0.9 * join * left;
        bend.y = bend.y + (source.y + (rest.y - source.y) * 0.5 - bend.y) * join * 0.6;
        stopAtLogo(rest, bend, size);
        links.set(i + 2, source, bend, rest, left > 0.12 ? 1 : 0);
        links.setPulse(i + 2, wave > 0 ? radius / distance : 9);
      });

      links.setTime(time);
      // Pendant la charge, les fils pâlissent ; l'onde les rallume, plus forts.
      const relit = ramp(wave, 0, 0.3);
      links.setGain((1 - 0.45 * charge) * (1 - relit) + 1.25 * relit);

      veil.uniforms.uForce.value = 0.55 * charge * (1 - ramp(wave, 0.04, 0.4));
      veil.mesh.visible = veil.uniforms.uForce.value > 0;
      shadeBackdrop(veil.uniforms.uForce.value);

      front.mesh.visible = blasting;
      front.uniforms.uRadius.value = radius;
      front.uniforms.uForce.value = ramp(wave, 0, 0.03) * (1 - ramp(wave, 0.5, WAVE.lasts - 0.05)) * (1 - ramp(at, PULL.from, PULL.to));
      // Un seul éclair, très bref, et jamais quand l'onde se rembobine.
      const rewinding = wave < lastWave;
      lastWave = wave;
      front.uniforms.uFlash.value = rewinding ? 0 : 0.8 * ramp(wave, 0, 0.03) * (1 - clamp01((wave - 0.03) / 0.16)) ** 2;

      const drawnIn = clamp01((at - BLAST.charge) / (BLAST.at - 0.02 - BLAST.charge));
      const swallowed = clamp01((at - PULL.from) / (PULL.to + 0.04 - PULL.from));
      const { uPhase, uGain, uLength } = streaks.uniforms;
      uPhase.value = swallowed > 0 ? swallowed : drawnIn;
      uLength.value = swallowed > 0 ? 0.75 : 0.3;
      uGain.value = swallowed > 0 ? 1.1 : 0.5;
      streaks.mesh.visible = swallowed > 0 || (drawnIn > 0 && drawnIn < 1);
    },
    dispose() {
      shadeBackdrop(0);
      links.dispose();
      for (const { mesh, material } of [front, veil, streaks]) {
        mesh.geometry.dispose();
        material.dispose();
      }
    },
  };
}
