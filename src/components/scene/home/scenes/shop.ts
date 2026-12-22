import { Group, type Texture } from "three";
import { createDevices } from "../../devices";
import { rush, settle } from "../track";
import type { Stage, StoryScene } from "../types";
import { PLACES } from "../world";
import { EDGE } from "./handover";
import { placeDevice } from "./place";
import { slideAt } from "./showcase";

/** Une fois la caméra derrière, l'ordinateur et le téléphone sortent. */
const GONE = { from: 4.2, to: 4.54 } as const;

/**
 * Scène 3 : l'ordinateur et le téléphone montent, la même boutique sur les deux,
 * puis les deux écrans défilent jusqu'au site vitrine.
 * Les produits qui s'en détachent sont dans `crm.ts`.
 */
export function createShop(stage: Stage): StoryScene {
  const { cast, orientation, quality, locale } = stage;
  const { computer, phone } = PLACES[orientation];
  const object = new Group();
  let release = () => {};
  let screens: Record<"computer" | "phone", readonly [shop: Texture, showcase: Texture]> | null = null;

  return {
    object,
    async prepare() {
      const suffix = quality === "low" ? "-mobile" : "";
      const [devices, ...images] = await Promise.all([
        createDevices({ quality }),
        ...["boutique-ordinateur", "vitrine-ordinateur", "boutique-appli", "vitrine-appli"].map(
          (name) => stage.texture(`ecrans/${name}-${locale}${suffix}.webp`)
        ),
      ]);
      release = devices.dispose;
      screens = { computer: [images[0], images[1]], phone: [images[2], images[3]] };
      devices.computer.setScreen(images[0]);
      devices.phone.setScreen(images[2]);
      object.add(devices.computer.object, devices.phone.object);
      cast.computer = devices.computer;
      cast.phone = devices.phone;
    },
    update({ at, showcase, time }) {
      if (at < 1.9 || at >= GONE.to) return;
      const slide = slideAt(showcase);
      // Vus de derrière, ils gêneraient la lecture du CRM : ils montent.
      const leave = 9 * rush(at, GONE.from, GONE.to, 2);
      if (cast.computer && screens) {
        placeDevice(cast.computer, computer, {
          lift: leave - 0.8 * (1 - settle(at, 2, 2.78, 2)),
        });
        cast.computer.setScreenScroll(...screens.computer, slide);
        cast.computer.setGlow(EDGE);
      }
      if (cast.phone && screens) {
        placeDevice(cast.phone, phone, {
          lift:
            leave - 2.2 * (1 - settle(at, 2.1, 2.85, 2)) + 0.025 * Math.sin(time * 1.1),
          spin: 0.05 * Math.sin(time * 0.7),
        });
        cast.phone.setScreenScroll(...screens.phone, slide);
        cast.phone.setGlow(EDGE);
      }
    },
    dispose() {
      release();
    },
  };
}
