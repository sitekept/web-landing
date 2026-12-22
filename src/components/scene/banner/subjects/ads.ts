import { Group, Vector3 } from "three";
import { createDevices, type Devices } from "../../devices";
import { LINK_WIDTH, createLinks } from "../../home/links";
import { LOGOS, bendLink, createLogoRing, stopAtLogo, type LogoRing } from "../../home/logo-ring";
import { createAdsPose } from "../../home/scenes/ads-pose";
import { placeDevice } from "../../home/scenes/place";
import { LEVELS, behind } from "../../home/world";
import { GLOW, type BannerStage, type Subject } from "../types";

const { hub } = LEVELS.landscape;

/** Moment du palier des pubs, à l'accueil : la ronde des logos y est ouverte. */
const REST = 6.7;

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
  let logos: LogoRing | null = null;

  return {
    object,
    target: { wide: behind(0, hub), compact: behind(0, hub) },
    turn: 180,
    tilt: 0,
    async prepare() {
      const suffix = quality === "low" ? "-mobile" : "";
      const [made, board, ...marks] = await Promise.all([
        createDevices({ quality }),
        texture(`ecrans/dashboard-pubs-${locale}${suffix}.webp`),
        ...LOGOS.map((name) => texture(`logos/${name}.webp`)),
      ]);
      devices = made;
      logos = createLogoRing(marks);
      object.add(made.phone.object, logos.object);
      made.phone.setScreen(board);
      made.phone.setGlow(GLOW);
    },
    update({ time, turn }) {
      if (!devices || !logos) return;
      const { place, lift, spin } = pose.phone(REST, time);
      placeDevice(devices.phone, place, { lift, spin });

      links.setTime(time);
      for (let i = 0; i < LOGOS.length; i++) {
        pose.spot(i, REST, time, spot);
        logos.set(i, spot, pose.logo, turn, 1);
        bendLink(heart, spot, bend);
        stopAtLogo(spot, bend, pose.logo);
        links.set(i, heart, bend, spot, 1);
      }
    },
    dispose() {
      links.dispose();
      logos?.dispose();
      devices?.dispose();
    },
  };
}
