import { Vector3 } from "three";
import { LOGOS } from "../logo-ring";
import { ramp, settle } from "../track";
import type { Orientation } from "../types";
import { LEVELS, PLACES, behind, type Place } from "../world";

/**
 * Le téléphone des pubs et ses six logos, à un moment donné. La scène 5 les
 * place ainsi ; l'onde de choc part de la même pose, sans coupure.
 *
 * Les logos font une ronde lente autour du téléphone, sur une courbe tournée
 * vers nous : large sur ordinateur, haute sur mobile. Le défilement la fait
 * tourner, le temps la fait dériver un peu. Ils restent droits, face à nous.
 */
interface Ring {
  /** Demi-largeur et demi-hauteur de la ronde, en unités de scène. */
  width: number;
  height: number;
  /**
   * Forme : 2 pour une ellipse ; plus, pour une ellipse aux flancs plus droits,
   * qui longe un téléphone haut sans jamais passer devant son écran.
   */
  power: number;
  logo: number;
  /**
   * Ordre des logos sur la ronde, et angle de la ronde quand elle s'arrête :
   * chacun finit du côté de sa place dans le réseau, qu'il rejoint sans croiser.
   */
  order: readonly (typeof LOGOS)[number][];
  end: number;
}

const RINGS: Record<Orientation, Ring> = {
  landscape: {
    width: 3.6,
    height: 2.06,
    power: 2.4,
    logo: 1.1,
    order: ["meta", "tiktok", "instagram", "googleads", "muse", "linkedin"],
    end: -0.23,
  },
  portrait: {
    width: 1.6,
    height: 2.85,
    power: 4,
    logo: 0.68,
    order: ["linkedin", "meta", "tiktok", "instagram", "googleads", "muse"],
    end: -1.05,
  },
};

/** La ronde : plus d'un demi-tour sur la scène, et une lente dérive dans le temps. */
const ROUND = { from: 5.8, to: 7.52, turns: 0.625, drift: 0.3 } as const;

/** Point de la ronde à l'angle `angle`. */
function onRing({ width, height, power }: Ring, angle: number): [number, number] {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const bend = 2 / power;
  return [
    width * Math.sign(c) * Math.abs(c) ** bend,
    height * Math.sign(s) * Math.abs(s) ** bend,
  ];
}

export function createAdsPose(orientation: Orientation) {
  const { at: center, scale } = PLACES[orientation].ads;
  const ring = RINGS[orientation];
  const { hub } = LEVELS[orientation];
  const portrait = orientation === "portrait";
  /** Hauteur d'où part le téléphone : il entre avec la caméra qui descend. */
  const entry = portrait ? -2.4 : -1.1;
  /** Sur ordinateur, il monte en place pendant que les panneaux partent. */
  const lands: readonly [number, number] = portrait ? [5.72, 6.0] : [5.62, 5.94];
  /** Angle de la ronde : `ring.end` à la fin de la scène, temps mis à part. */
  const turned = (at: number, time: number) =>
    ring.end +
    ROUND.turns * 2 * Math.PI * (ramp(at, ROUND.from, ROUND.to) - 1) +
    ROUND.drift * Math.sin(0.12 * time);
  const slots = LOGOS.map((name) => ring.order.indexOf(name));

  return {
    logo: ring.logo,
    phone(at: number, time: number): { place: Place; lift: number; spin: number } {
      const arrive = settle(at, ...lands, 2);
      return {
        place: { at: center, scale, turn: 0 },
        lift: entry * (1 - arrive) + 0.03 * Math.sin(time * 1.1),
        // Presque de face dès son entrée ; il se balance à peine avec la ronde.
        spin:
          Math.PI +
          0.45 * (1 - arrive) +
          0.12 * Math.sin(2 * ramp(at, ROUND.from, ROUND.to) + 0.3 * time),
      };
    },
    /** Place du logo `i`, face à nous quel que soit l'angle. */
    spot(i: number, at: number, time: number, target: Vector3) {
      const angle = (slots[i] / 6) * 2 * Math.PI + turned(at, time);
      const [x, y] = onRing(ring, angle);
      return target.set(
        ...behind(x, hub + y + 0.035 * Math.sin(time * 0.9 + i * 1.9))
      );
    },
  };
}
