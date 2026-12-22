import { Group, Mesh, Vector3, type Texture } from "three";
import { createDevices, type Devices } from "../../devices";
import { createReveal } from "../../home/curve";
import { LINK_WIDTH, createLinks } from "../../home/links";
import { LOGOS, bendLink, createLogoRing, stopAtLogo, type LogoRing } from "../../home/logo-ring";
import { createAdsPose } from "../../home/scenes/ads-pose";
import { placeDevice } from "../../home/scenes/place";
import { ramp } from "../../home/track";
import { kickOf } from "../../home/wave";
import { LEVELS, behind } from "../../home/world";
import type { BannerStage, Subject } from "../types";

const { hub } = LEVELS.landscape;

/** Moment du palier des pubs, à l'accueil : la ronde des logos y est ouverte. */
const REST = 6.7;

const NEAR = 0.9;

/** La courbe se redessine, en secondes depuis que l'onde a touché le téléphone. */
const CURVE = [0.05, 1] as const;

/** Page « Réseaux et pubs » : le téléphone, son tableau, et les six logos. */
export function createAdsRing({ quality, locale, texture, view }: BannerStage): Subject {
  const pose = createAdsPose("landscape", view);
  const object = new Group();
  const links = createLinks(LOGOS.length, LINK_WIDTH);
  object.add(links.object);
  const heart = new Vector3(...behind(0, hub, -0.5));
  const spot = new Vector3();
  const bend = new Vector3();
  let devices: Devices | null = null;
  let boards: { bare: Texture; drawn: Texture } | null = null;
  let logos: LogoRing | null = null;
  let reveal: ReturnType<typeof createReveal> | null = null;
  // Assez loin derrière : le téléphone recule sans la toucher.
  const sphere = { at: behind(0, hub, -2.4), radius: 1.5, masked: true };

  return {
    object,
    target: { wide: behind(0, hub), compact: behind(0, hub) },
    turn: 180,
    tilt: 0,
    sphere: { wide: sphere, compact: sphere },
    wave: { wide: 1.4, compact: 1.1 },
    async prepare() {
      const suffix = quality === "low" ? "-mobile" : "";
      const [made, bare, drawn, ...marks] = await Promise.all([
        createDevices({ quality }),
        texture(`ecrans/dashboard-pubs-sans-courbe-${locale}${suffix}.webp`),
        texture(`ecrans/dashboard-pubs-${locale}${suffix}.webp`),
        ...LOGOS.map((name) => texture(`logos/${name}.webp`)),
      ]);
      devices = made;
      boards = { bare, drawn };
      logos = createLogoRing(marks);
      object.add(made.phone.object, logos.object);
      const screen = made.phone.object.getObjectByName("ecran");
      if (screen instanceof Mesh) {
        reveal = createReveal(screen);
        reveal.uniforms.uImage.value = drawn;
        made.phone.object.add(reveal.mesh);
      }
    },
    update({ time, turn, charge, wave, hit, light, glow, push, pulse }) {
      if (!devices || !boards || !logos) return;
      const { place, lift, spin } = pose.phone(REST, time);
      spot.set(...place.at);
      const { lit, since } = hit(spot, NEAR);
      push(spot, since);
      placeDevice(devices.phone, { ...place, at: spot.toArray() }, { lift, spin });
      devices.phone.setGlow(glow(lit));
      // L'onde efface la courbe, qui se redessine.
      const redraws = reveal !== null && since >= 0 && since < CURVE[1];
      devices.phone.setScreenMix(null, redraws ? boards.bare : boards.drawn, light(lit));
      if (reveal) {
        reveal.mesh.visible = redraws;
        reveal.uniforms.uReveal.value = 1.02 * ramp(since, ...CURVE);
      }

      links.setTime(time);
      links.setGain(1 - 0.45 * charge + 0.35 * ramp(wave, 0, 0.2) * (1 - ramp(wave, 0.7, 1.2)));
      LOGOS.forEach((_, i) => {
        pose.spot(i, REST, time, spot);
        const touched = hit(spot);
        links.setPulse(i, pulse(spot));
        push(spot, touched.since);
        const size = pose.logo * (1 + 0.16 * kickOf(touched.since));
        logos!.set(i, spot, size, turn, light(touched.lit) ** 1.6);
        bendLink(heart, spot, bend);
        stopAtLogo(spot, bend, size);
        links.set(i, heart, bend, spot, 1);
      });
    },
    dispose() {
      links.dispose();
      reveal?.material.dispose();
      logos?.dispose();
      devices?.dispose();
    },
  };
}
