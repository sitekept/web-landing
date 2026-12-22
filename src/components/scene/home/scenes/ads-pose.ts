import { Vector3 } from "three";
import { LOGOS } from "../logo-ring";
import { captionGone } from "../timeline";
import { ramp, settle } from "../track";
import type { Orientation, View } from "../types";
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
  /** Demi-largeur de la ronde au plus, et demi-hauteur, en unités de scène. */
  width: number;
  height: number;
  /**
   * Sur ordinateur, la ronde suit la forme de l'écran : les logos des côtés
   * sont à `spread` de la largeur depuis le milieu, et restent entiers. 0 : la
   * demi-largeur est `width`, sauf si l'écran est trop étroit pour elle.
   */
  spread: number;
  /** Demi-largeur au moins : les logos ne passent pas sur le téléphone. */
  least: number;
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
    width: 4.2,
    height: 2.06,
    spread: 0.35,
    least: 1.6,
    power: 2.4,
    logo: 1.1,
    order: ["meta", "tiktok", "instagram", "googleads", "muse", "linkedin"],
    end: -0.23,
  },
  portrait: {
    width: 1.6,
    height: 2.85,
    spread: 0,
    least: 1.2,
    power: 4,
    logo: 0.68,
    order: ["linkedin", "meta", "tiktok", "instagram", "googleads", "muse"],
    end: -1.05,
  },
};

/** La ronde : plus d'un demi-tour sur la scène, et une lente dérive dans le temps. */
const ROUND = { from: 5.8, to: 7.52, turns: 0.625, drift: 0.3 } as const;

/** Air entre un logo et le bord de l'écran, en pixels. */
const MARGIN = 12;

/**
 * Sur mobile, le titre des pubs monte en s'effaçant : le bas de la ronde
 * remonte avec lui, aucun logo ne passe sur le titre. Les logos du bas
 * s'écartent en même temps vers les côtés de la ronde : ils remontent à côté
 * du téléphone, jamais derrière lui.
 */
const TUCK = { from: 7.28, to: 7.5, by: 0.85 } as const;

/** Point de la ronde à l'angle `angle`, pour une demi-largeur `width`. */
function onRing(
  { height, power }: Ring,
  width: number,
  angle: number
): [number, number] {
  const c = Math.cos(angle);
  const s = Math.sin(angle);
  const bend = 2 / power;
  return [
    width * Math.sign(c) * Math.abs(c) ** bend,
    height * Math.sign(s) * Math.abs(s) ** bend,
  ];
}

/** Demi-largeur de la ronde dans ce cadre. */
function widthIn(ring: Ring, { width, adsScale }: View) {
  const room = (width / 2 - MARGIN) / adsScale - ring.logo / 2;
  const wanted = ring.spread > 0 ? (ring.spread * width) / adsScale : ring.width;
  return Math.max(Math.min(wanted, ring.width, room), ring.least);
}

export function createAdsPose(orientation: Orientation, view: View) {
  const { at: center, scale } = PLACES[orientation].ads;
  const ring = RINGS[orientation];
  const { hub } = LEVELS[orientation];
  const portrait = orientation === "portrait";
  /** Hauteur d'où part le téléphone : il entre avec la caméra qui descend. */
  const entry = portrait ? -2.4 : -1.1;
  /** Sur ordinateur, il monte en place pendant que les panneaux partent. */
  const lands: readonly [number, number] = portrait ? [5.72, 6.0] : [5.62, 5.94];
  const gone = captionGone("crm");
  /** Angle de la ronde : `ring.end` à la fin de la scène, temps mis à part. */
  const turned = (at: number, time: number) =>
    ring.end +
    ROUND.turns * 2 * Math.PI * (ramp(at, ROUND.from, ROUND.to) - 1) +
    ROUND.drift * Math.sin(0.12 * time);
  const slots = LOGOS.map((name) => ring.order.indexOf(name));

  return {
    logo: ring.logo,
    phone(
      at: number,
      time: number
    ): { place: Place; lift: number; spin: number; shown: number; low: number } {
      const arrive = settle(at, ...lands, 2);
      return {
        // Avant de monter, il attend sous l'image (voir `ads.ts`). Il ne la
        // quitte qu'une fois le texte du CRM complètement effacé : rien de lui
        // ne passe jamais sous ce texte, sur aucun format.
        shown: ramp(at, gone, Math.max(lands[0] + 0.04, gone + 0.06)),
        /** Son décalage vertical, sans le léger flottement. */
        low: entry * (1 - arrive),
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
      const half = widthIn(ring, view);
      const [x, y] = onRing(ring, half, angle);
      const tucked = portrait ? ramp(at, TUCK.from, TUCK.to) : 0;
      const low = (1 - Math.sin(angle)) / 2;
      const raised = y + TUCK.by * tucked * low;
      // Ils s'écartent plus vite qu'ils ne montent.
      const aside = x + (Math.sign(x) * half - x) * Math.min(1, 2 * tucked) * Math.min(1, 2 * low);
      return target.set(
        ...behind(aside, hub + raised + 0.035 * Math.sin(time * 0.9 + i * 1.9))
      );
    },
  };
}
