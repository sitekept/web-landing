import { Group, type Texture } from "three";
import type { BannerFormat } from "@/components/site/service-banner/frames";
import { createDevices, type Device, type Devices } from "../../devices";
import { placeDevice } from "../../home/scenes/place";
import { ramp } from "../../home/track";
import { LEVELS, PLACES, type Place } from "../../home/world";
import { GLOW, type BannerFrame, type BannerStage, type Subject } from "../types";

const { shop } = LEVELS.landscape;
const { computer, phone } = PLACES.landscape;

/** Sur téléphone, l'appareil passe devant le pied de l'ordinateur, plus grand. */
const SPOTS: Record<BannerFormat, { computer: Place; phone: Place }> = {
  wide: { computer, phone },
  compact: { computer, phone: { at: [1.72, shop - 1.42, 1.1], scale: 1.16, turn: -0.16 } },
};

/**
 * Les écrans défilent lentement entre le site vitrine et la boutique, jamais les
 * deux sur la même page. En secondes.
 */
const TURN = { waits: 5, slides: 2.4 } as const;

function slideAt(time: number): number {
  const past = time % (2 * (TURN.waits + TURN.slides));
  const back = 2 * TURN.waits + TURN.slides;
  return ramp(past, TURN.waits, TURN.waits + TURN.slides) - ramp(past, back, back + TURN.slides);
}

/** Page « Site internet » : l'ordinateur et le téléphone, avec leurs écrans. */
export function createSite({ quality, locale, texture }: BannerStage): Subject {
  const object = new Group();
  let devices: Devices | null = null;
  let screens: Record<"computer" | "phone", readonly [Texture, Texture]> | null = null;

  function show(
    device: Device,
    place: Place,
    [first, second]: readonly [Texture, Texture],
    { time, life }: BannerFrame,
    beat: number
  ) {
    placeDevice(device, place, {
      lift: 0.03 * life * Math.sin(time * beat),
      spin: 0.04 * life * Math.sin(time * beat * 0.7),
    });
    device.setScreenScroll(first, second, slideAt(time));
    device.setGlow(GLOW);
  }

  return {
    object,
    target: {
      wide: [0.56, shop - 0.45, 0.2],
      compact: [0, shop - 0.66, 0.2],
    },
    turn: -9,
    tilt: 3,
    async prepare() {
      const suffix = quality === "low" ? "-mobile" : "";
      const [made, ...images] = await Promise.all([
        createDevices({ quality }),
        ...["vitrine-ordinateur", "boutique-ordinateur", "boutique-appli", "vitrine-appli"].map(
          (name) => texture(`ecrans/${name}-${locale}${suffix}.webp`)
        ),
      ]);
      devices = made;
      screens = { computer: [images[0], images[1]], phone: [images[2], images[3]] };
      object.add(made.computer.object, made.phone.object);
    },
    update(frame) {
      if (!devices || !screens) return;
      const spots = SPOTS[frame.format];
      show(devices.computer, spots.computer, screens.computer, frame, 0.7);
      show(devices.phone, spots.phone, screens.phone, frame, 1.1);
    },
    dispose: () => devices?.dispose(),
  };
}
