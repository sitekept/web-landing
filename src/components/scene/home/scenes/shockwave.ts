import { Group, Vector3, type Object3D, type PerspectiveCamera, type Texture } from "three";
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
  { logo: number; aside: number; arc: number; at: readonly (readonly [number, number])[] }
> = {
  // Sur ordinateur, au moins 24 px d'air à l'écran entre chaque logo et
  // chaque appareil, de 1000 à 2560 px de large.
  landscape: {
    logo: 0.94,
    aside: 0,
    arc: 0.14,
    at: [[3.09, 0], [3.05, 1.4], [-1.22, 1.8], [0.22, 1.8], [-0.5, -1.78], [3.05, -1.4]],
  },
  portrait: {
    logo: 0.8,
    aside: 0.5,
    arc: 0,
    at: [[1.34, 1.5], [1.34, 2.75], [-1.34, 1.5], [-1.34, 2.75], [-1.26, 0.02], [1.26, 0.02]],
  },
};

/** Le réseau se met en place. */
const JOIN = { from: HANDOVER.network, to: 8.02 } as const;

/**
 * Sur ordinateur, en deux temps, pour qu'aucun logo ne touche un appareil :
 * les logos et le téléphone gagnent d'abord leurs places, l'ordinateur encore
 * hors cadre ; puis l'ordinateur entre par la gauche, à l'horizontale, dans
 * le couloir laissé libre entre les logos du haut et celui du bas.
 */
const GATHER = { from: HANDOVER.network, to: 7.8 } as const;
const SLIDE = { from: 7.8, to: JOIN.to } as const;

/**
 * Dans ce premier temps, sur ordinateur, le téléphone part un peu après les
 * logos de droite, qui s'écartent devant lui. Même ordre que `LOGOS`.
 */
const PHONE_GATHER = [7.57, GATHER.to] as const;
const LOGO_GATHER: readonly (readonly [number, number])[] = [
  [GATHER.from, 7.68],
  [GATHER.from, 7.68],
  [GATHER.from, GATHER.to],
  [GATHER.from, GATHER.to],
  [GATHER.from, GATHER.to],
  [GATHER.from, 7.68],
];

/**
 * Sur mobile, avance des logos vers l'objectif au milieu de leur trajet : ils
 * passent au-dessus de l'ordinateur qui monte. Sur ordinateur, rien à passer.
 */
const AHEAD: Record<Orientation, number> = { landscape: 0, portrait: 2.2 };

/** Air entre l'ordinateur et le bord gauche de l'image avant qu'il n'entre : son halo compris. */
const OFFSTAGE = 90;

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

const probe = new Vector3();

/**
 * De combien pousser vers la gauche de l'image l'appareil posé en `at`, de
 * demi-largeur `half`, pour qu'il soit tout entier hors cadre. La gauche de
 * l'image est vers +x : la caméra regarde l'arrière de la scène.
 */
function offstage(at: Vector3, half: number, camera: PerspectiveCamera, width: number) {
  probe.copy(at).project(camera);
  const x = ((probe.x + 1) / 2) * width;
  probe.copy(at).setX(at.x + 1).project(camera);
  const perUnit = x - ((probe.x + 1) / 2) * width;
  if (perUnit <= 0) return 0;
  return half + (x + OFFSTAGE) / perUnit;
}

/** Air entre un logo et le bord de l'image, en pixels. */
const MARGIN = 12;

/** Ramène vers le milieu un logo de demi-largeur `half` qui sortirait de l'image. */
function keepInFrame(at: Vector3, half: number, camera: PerspectiveCamera, width: number) {
  probe.copy(at).project(camera);
  const x = ((probe.x + 1) / 2) * width;
  probe.copy(at).setX(at.x + 1).project(camera);
  const perUnit = x - ((probe.x + 1) / 2) * width;
  if (perUnit <= 0) return;
  const room = half * perUnit + MARGIN;
  if (x < room) at.x -= (room - x) / perUnit;
  else if (x > width - room) at.x += (x - (width - room)) / perUnit;
}

/** Défilement très rapide : l'onde s'efface avec la fin de l'histoire. */
const GONE = STORY_SCREENS - 0.1;

/** Lumière qui reste aux écrans et aux logos quand la sphère a tout aspiré. */
const DIM = 0.5;

export function createShockwave(stage: Stage): StoryScene {
  const { cast, orientation, quality, locale } = stage;
  const { network } = PLACES[orientation];
  const spots = SPOTS[orientation];
  const pose = createAdsPose(orientation, stage.view);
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
    update({ at, time, wave, shot, covered }) {
      const blasting = wave > 0 && wave < WAVE.lasts;
      object.visible = at >= HANDOVER.network && (at < PULL.to + 0.06 || (blasting && at < GONE));
      if (!object.visible) return;

      const landscape = orientation === "landscape";
      const join = landscape ? ramp(at, GATHER.from, GATHER.to) : ramp(at, JOIN.from, JOIN.to);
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
        if (landscape) {
          // Il entre par la gauche, à l'horizontale, une fois les logos placés.
          const half = HULLS.computer[0] * scale;
          rest.x += offstage(rest, half, stage.camera, stage.view.width) * (1 - settle(at, SLIDE.from, SLIDE.to, 2.2));
        } else {
          // Il monte par le bas. Il attend que la phrase des pubs ait disparu :
          // il passe sous elle, et part d'assez bas pour n'entrer dans l'image
          // qu'une fois.
          rest.y -= 7 * (1 - settle(at, 7.6, JOIN.to, 2.2));
        }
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
        const wired = landscape ? ramp(at, 7.9, JOIN.to) : ramp(at, 7.8, 8);
        links.set(0, source, bend, spot, wired * ramp(left, 0.1, 0.3));
      }
      if (phone && screens) {
        const { place, lift, spin } = pose.phone(at, time);
        const { at: home, scale, turn } = network.phone;
        const moved = landscape ? ramp(at, ...PHONE_GATHER) : join;
        rest.set(place.at[0], place.at[1] + lift, place.at[2]).lerp(spot.set(...home), moved);
        // Il passe devant la sphère, sans la traverser. Sur ordinateur, il
        // garde sa taille à l'écran en passant : il ne mord pas sur les logos.
        const far = rest.distanceTo(stage.camera.position);
        rest.z -= 1.3 * Math.sin(Math.PI * moved) ** 0.8;
        const kept = landscape ? rest.distanceTo(stage.camera.position) / far : 1;
        const { lit, kick } = hit(rest, NEAR);
        move(rest, kick, 0.3);
        const size = (place.scale + (scale - place.scale) * moved) * kept;
        placeDevice(
          phone,
          { at: rest.toArray(), scale: size, turn: turn * moved },
          { spin: spin + (Math.PI - spin) * moved + 0.2 * kick + 2.4 * pull, size: left }
        );
        phone.setScreenMix(null, screens.board, Math.max(dark, lit));
        phone.setGlow(EDGE + (1 - EDGE) * lit);
        bendLink(source, rest, bend);
        stopAtHull(phone.object, bend, HULLS.phone, spot);
        bendLink(source, spot, bend);
        links.set(1, source, bend, spot, ramp(moved, 0.3, 0.6) * ramp(left, 0.1, 0.3));
      }
      distances.forEach((distance, i) =>
        links.setPulse(i, wave > 0 ? radius / distance : 9)
      );

      LOGOS.forEach((_, i) => {
        const [x, y] = spots.at[i];
        const own = landscape ? ramp(at, ...LOGO_GATHER[i]) : join;
        pose.spot(i, at, time, rest).lerp(spot.set(...behind(x, level + y, -0.2)), own);
        rest.y += own * 0.03 * Math.sin(time * 0.9 + i * 1.9);
        // Sur mobile, en chemin, il passe devant l'ordinateur qui monte :
        // rapproché de l'objectif sur sa ligne de visée, et réduit d'autant,
        // il garde sa place et sa taille à l'écran.
        const ahead = AHEAD[orientation] * Math.sin(Math.PI * own);
        // Sur mobile, le téléphone grandit en passant devant la sphère : les
        // logos s'écartent un peu de lui le temps qu'il passe.
        rest.x += Math.sign(rest.x - hub.x) * spots.aside * Math.sin(Math.PI * own);
        // Sur ordinateur, ceux du haut montent un peu en chemin, ceux du bas
        // descendent : le téléphone passe entre eux sans les toucher.
        rest.y += Math.sign(rest.y - hub.y) * spots.arc * Math.sin(Math.PI * own);
        const sight = rest.distanceTo(stage.camera.position);
        rest.lerp(stage.camera.position, ahead / sight);
        const near = (sight - ahead) / sight;
        const size = (pose.logo + (spots.logo - pose.logo) * own) * left * near;
        // Sur mobile, écarté du téléphone, il reste pourtant entier à l'écran.
        if (!landscape && logos && own > 0 && own < 1)
          keepInFrame(rest, (logos.widthOf(i) * size) / 2, stage.camera, stage.view.width);
        const { lit, kick } = hit(rest);
        const distance = Math.hypot(rest.x - hub.x, rest.y - hub.y);
        move(rest, kick, 0.42);
        logos?.set(i, rest, size * (1 + 0.2 * kick), shot.turn, Math.max(dark, lit) ** 1.6);
        bendLink(source, rest, bend);
        // Les fils des logos de droite passent derrière le téléphone.
        bend.z += 0.9 * own * left;
        bend.y = bend.y + (source.y + (rest.y - source.y) * 0.5 - bend.y) * own * 0.6;
        stopAtLogo(rest, bend, size * (1 + 0.2 * kick));
        links.set(i + 2, source, bend, rest, left > 0.12 ? 1 : 0);
        links.setPulse(i + 2, wave > 0 ? radius / distance : 9);
      });

      links.setTime(time);
      // Pendant la charge, les fils pâlissent ; l'onde les rallume, plus forts.
      const relit = ramp(wave, 0, 0.3);
      links.setGain((1 - 0.45 * charge) * (1 - relit) + 1.25 * relit);

      // Après un geste très rapide, l'onde peut encore courir quand le titre
      // des réalisations arrive : elle s'efface devant lui.
      const clear = 1 - covered;
      veil.uniforms.uForce.value = 0.55 * charge * (1 - ramp(wave, 0.04, 0.4)) * clear;
      veil.mesh.visible = veil.uniforms.uForce.value > 0;
      shadeBackdrop(veil.uniforms.uForce.value);

      front.mesh.visible = blasting && clear > 0;
      front.uniforms.uRadius.value = radius;
      front.uniforms.uForce.value = ramp(wave, 0, 0.03) * (1 - ramp(wave, 0.5, WAVE.lasts - 0.05)) * (1 - ramp(at, PULL.from, PULL.to)) * clear;
      // Un seul éclair, très bref, et jamais quand l'onde se rembobine.
      const rewinding = wave < lastWave;
      lastWave = wave;
      front.uniforms.uFlash.value = rewinding ? 0 : 0.8 * clear * ramp(wave, 0, 0.03) * (1 - clamp01((wave - 0.03) / 0.16)) ** 2;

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
