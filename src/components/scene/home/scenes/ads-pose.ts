import { Vector3 } from "three";
import { ramp, track } from "../track";
import type { Orientation } from "../types";
import { LEVELS, PLACES, behind, type Place } from "../world";

/**
 * Le téléphone des pubs et ses six logos, à un moment donné. La scène 5 les
 * place ainsi ; l'onde de choc part de la même pose, sans coupure.
 */
interface Ring {
  /** Place de chaque logo autour du téléphone, vu de face (x, y). */
  spots: readonly (readonly [x: number, y: number])[];
  logo: number;
  /** Part de la rotation du téléphone que suivent les logos. */
  follow: number;
}

/** Même ordre que `LOGOS`. Aucun ne passe devant ni derrière le téléphone. */
const RINGS: Record<Orientation, Ring> = {
  landscape: {
    spots: [[2.86, 0], [2.3, 1.16], [-2.86, 0], [-2.3, 1.16], [-2.3, -1.16], [2.3, -1.16]],
    logo: 1,
    follow: 1,
  },
  portrait: {
    spots: [[1.38, 0.05], [1.38, 1.4], [-1.38, 0.05], [-1.38, 1.4], [-1.38, -1.3], [1.38, -1.3]],
    logo: 0.58,
    follow: 0.4,
  },
};

/** Le téléphone se tourne lentement d'un côté à l'autre, logos compris. */
const yawAt = track([
  [6.2, 0.3],
  [7.7, -0.3],
]);

export function createAdsPose(orientation: Orientation) {
  const { at: center, scale } = PLACES[orientation].ads;
  const ring = RINGS[orientation];
  const { hub } = LEVELS[orientation];
  /** Hauteur d'où part le téléphone : il entre avec la caméra qui descend. */
  const entry = orientation === "portrait" ? -2.4 : -1.5;

  return {
    logo: ring.logo,
    phone(at: number, time: number): { place: Place; lift: number; spin: number } {
      return {
        place: { at: center, scale, turn: 0 },
        lift: entry * (1 - ramp(at, 5.76, 6.34)) + 0.03 * Math.sin(time * 1.1),
        // Il entre de dos et finit son tour face à nous.
        spin: Math.PI + yawAt(at) - Math.PI * 1.5 * (1 - ramp(at, 5.86, 6.22)),
      };
    },
    /** Place du logo `i`, face à nous quel que soit l'angle. */
    spot(i: number, at: number, time: number, target: Vector3) {
      const [x, y] = ring.spots[i];
      const yaw = yawAt(at) * ring.follow;
      return target.set(
        ...behind(
          x * Math.cos(yaw),
          hub + y + 0.035 * Math.sin(time * 0.9 + i * 1.9),
          x * Math.sin(yaw)
        )
      );
    },
  };
}
