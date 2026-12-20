import type { Orientation } from "./types";
import type { Triple } from "./track";

/**
 * Le décor : où se tient chaque scène, et par où passe le fil. Tout descend le
 * long de l'axe vertical, donc tout entre par le bas de l'image. La caméra
 * passe derrière l'ordinateur à la scène du CRM et y reste.
 */
export const LEVEL = {
  sphere: -4.2,
  shop: -9.4,
  ads: -16.6,
  hub: -24,
} as const;

/** Distance entre l'ordinateur et le plan des scènes vues de derrière. */
const DEPTH = 7;

/** Point d'une scène vue de derrière : x vers la droite de l'image, z vers nous. */
export const behind = (x: number, y: number, z = 0): Triple => [
  -x,
  y,
  -DEPTH - z,
];

export interface Place {
  at: Triple;
  scale: number;
  /** Angle propre, en plus de celui de la scène. */
  turn: number;
}

interface Places {
  computer: Place;
  phone: Place;
  /** `scale` : largeur du panneau « Commandes ». */
  crm: Place;
  /** Le téléphone des pubs, et l'anneau de logos autour de lui. */
  ads: Place;
  /** Le réseau relié, au moment de l'onde de choc. */
  network: { computer: Place; phone: Place };
}

/** Où se pose chaque objet. */
export const PLACES: Record<Orientation, Places> = {
  landscape: {
    computer: { at: [0, LEVEL.shop, 0], scale: 1, turn: 0 },
    phone: { at: [3.42, LEVEL.shop - 0.5, 0.7], scale: 1, turn: -0.2 },
    crm: { at: behind(0, LEVEL.shop), scale: 4.5, turn: 0 },
    ads: { at: behind(0, LEVEL.ads), scale: 1.1, turn: 0 },
    network: {
      computer: { at: behind(-3.35, LEVEL.hub + 0.28), scale: 0.74, turn: 0.16 },
      phone: { at: behind(3, LEVEL.hub), scale: 1.12, turn: -0.12 },
    },
  },
  portrait: {
    computer: { at: [0, LEVEL.shop, 0], scale: 1, turn: 0 },
    phone: { at: [1.05, LEVEL.shop - 3.5, 1.5], scale: 1.5, turn: -0.16 },
    crm: { at: behind(0, LEVEL.shop - 0.6), scale: 4.5, turn: 0 },
    ads: { at: behind(0, LEVEL.ads), scale: 1.5, turn: 0 },
    network: {
      computer: { at: behind(0, LEVEL.hub + 3.1), scale: 0.82, turn: 0 },
      phone: { at: behind(0, LEVEL.hub - 2.95), scale: 1, turn: 0 },
    },
  },
};

/** Les haltes de la sphère le long du fil. */
export type MarkName = "sphere" | "shop" | "crm" | "ads" | "hub";

export interface Waypoint {
  at: Triple;
  mark?: MarkName;
}

const { sphere: S, shop: B, ads: P, hub: H } = LEVEL;

/** Du pied du S au pôle de la pelote, puis à son centre. */
const DESCENT: Waypoint[] = [
  { at: [-1.24, -1.38, 0.1] },
  { at: [-1.06, -1.96, 0.3] },
  { at: [-0.1, -2.3, 0.45] },
  { at: [0.46, -2.75, 0.6] },
  { at: [0.24, S + 0.68, 0.36] },
  { at: [0, S, 0], mark: "sphere" },
];

/** La route du fil après le S. */
export const ROUTES: Record<Orientation, Waypoint[]> = {
  landscape: [
    ...DESCENT,
    { at: [0.5, S - 1.5, 0.1] },
    { at: [2.2, S - 2.2, 0.4] },
    { at: [3.3, B + 2.6, 0.6] },
    { at: [3.5, B + 1.42, 0.7], mark: "shop" },
    { at: [4.3, B + 1.5, -1.6] },
    { at: [4, B + 1.9, -4.4] },
    { at: [1, B + 2.3, -6.6] },
    { at: behind(1.5, B + 1.36, 0.45), mark: "crm" },
    { at: behind(2.8, B + 2.1, 0) },
    { at: behind(2.85, B + 0.4, -0.6) },
    { at: behind(-0.8, P + 3.4, -0.8) },
    { at: behind(-3.4, P + 1.7, -0.2) },
    { at: behind(-4.2, P - 0.2, 0.2), mark: "ads" },
    { at: behind(-3.2, P - 2.2, 0.3) },
    { at: behind(-0.9, H + 3.6, 0.2) },
    { at: behind(0.1, H + 1.4, 0.1) },
    { at: behind(0, H), mark: "hub" },
  ],
  portrait: [
    ...DESCENT,
    { at: [-0.4, S - 1.3, -0.3] },
    { at: [-1.9, B + 2.3, -0.9] },
    { at: [-1.6, B + 0.5, -1.4] },
    { at: [0.9, B - 0.4, -1.5] },
    { at: [0.6, B - 1.9, -1.2] },
    { at: [-1.5, B - 2.4, 0.1] },
    { at: [-1.42, B - 3.5, 1.3], mark: "shop" },
    { at: [1.2, B - 2.6, -2.6] },
    { at: [2.6, B + 1.6, -5.2] },
    { at: behind(0.4, B + 4.6, 0.4) },
    { at: behind(1.45, B + 3.62, 0.45), mark: "crm" },
    { at: behind(2.3, B + 4.4, 0) },
    { at: behind(2.2, B + 1, -1.1) },
    { at: behind(1.85, P + 4.4, -1.2) },
    { at: behind(0.6, P + 1.4, -1.3) },
    { at: behind(-0.5, P - 1.4, -1.2) },
    { at: behind(-0.95, P - 2.6, -0.7) },
    { at: behind(0, P - 3.42, 0.3), mark: "ads" },
    { at: behind(0.5, H + 2.6, 0.2) },
    { at: behind(0.1, H + 1.4, 0.1) },
    { at: behind(0, H), mark: "hub" },
  ],
};
