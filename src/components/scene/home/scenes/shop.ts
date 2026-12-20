import { Group } from "three";
import { createDevices } from "../../devices";
import { ramp, rush, settle } from "../track";
import type { Stage, StoryScene } from "../types";
import { PLACES } from "../world";
import { placeDevice } from "./place";

/** Une fois la caméra derrière, l'ordinateur et le téléphone sortent. */
const GONE = { from: 5.0, to: 5.36 } as const;

/**
 * Scène 3, en ébauche : l'ordinateur et le téléphone montent, la même boutique
 * sur les deux. La caméra passe ensuite derrière (scène du CRM).
 */
export function createShop(stage: Stage): StoryScene {
  const { cast, orientation, quality, locale } = stage;
  const { computer, phone } = PLACES[orientation];
  const object = new Group();
  let release = () => {};

  return {
    object,
    async prepare() {
      const suffix = quality === "low" ? "-mobile" : "";
      const [devices, site, app] = await Promise.all([
        createDevices({ quality }),
        stage.texture(`ecrans/boutique-ordinateur-${locale}${suffix}.webp`),
        stage.texture(`ecrans/boutique-appli-${locale}${suffix}.webp`),
      ]);
      release = devices.dispose;
      devices.computer.setScreen(site);
      devices.phone.setScreen(app);
      object.add(devices.computer.object, devices.phone.object);
      cast.computer = devices.computer;
      cast.phone = devices.phone;
    },
    update({ at }) {
      if (at < 2.3 || at >= GONE.to) return;
      // Vus de derrière, ils gêneraient la lecture du CRM : ils montent.
      const leave = 9 * rush(at, GONE.from, GONE.to, 2);
      if (cast.computer) {
        placeDevice(cast.computer, computer, {
          lift: leave - 0.8 * (1 - settle(at, 2.6, 3.45, 2)),
        });
        cast.computer.setGlow(ramp(at, 3.05, 3.5));
      }
      if (cast.phone) {
        placeDevice(cast.phone, phone, {
          lift: leave - 2.6 * (1 - settle(at, 2.8, 3.55, 2)),
        });
        cast.phone.setGlow(ramp(at, 3.2, 3.65));
      }
    },
    dispose() {
      release();
    },
  };
}
