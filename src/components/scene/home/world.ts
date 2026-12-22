import type { Orientation } from "./types";
import type { Triple } from "./track";

/**
 * Le décor : où se tient chaque scène, et par où passe le fil. Tout descend le
 * long de l'axe vertical, donc tout entre par le bas de l'image. La caméra
 * passe derrière l'ordinateur à la scène du CRM et y reste.
 */
export const LEVELS = {
  /** `hub` : le téléphone des pubs, puis le centre de l'onde de choc. */
  landscape: { sphere: -3.1, shop: -6.8, hub: -10.7 },
  portrait: { sphere: -3.1, shop: -6.8, hub: -14.4 },
} as const satisfies Record<Orientation, Record<string, number>>;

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
  /** Le téléphone des pubs, entouré des logos. */
  ads: Place;
  /** Le réseau relié, au moment de l'onde de choc. */
  network: { computer: Place; phone: Place };
}

const { landscape: L, portrait: U } = LEVELS;

/** Où se pose chaque objet. */
export const PLACES: Record<Orientation, Places> = {
  landscape: {
    computer: { at: [0, L.shop, 0], scale: 1, turn: 0 },
    phone: { at: [3.12, L.shop - 0.45, 0.7], scale: 1, turn: -0.16 },
    crm: { at: behind(0, L.shop), scale: 4.5, turn: 0 },
    ads: { at: behind(0, L.hub), scale: 1.1, turn: 0 },
    network: {
      computer: { at: behind(-2.4, L.hub + 0.12), scale: 0.635, turn: 0.16 },
      phone: { at: behind(1.62, L.hub), scale: 1.12, turn: -0.14 },
    },
  },
  portrait: {
    computer: { at: [0, U.shop, 0], scale: 1, turn: 0 },
    phone: { at: [0.98, U.shop - 4.25, 1.5], scale: 1.8, turn: -0.14 },
    crm: { at: behind(0, U.shop - 0.6), scale: 4.5, turn: 0 },
    ads: { at: behind(0, U.hub), scale: 1.5, turn: 0 },
    network: {
      computer: { at: behind(0, U.hub - 2.05), scale: 0.625, turn: 0 },
      phone: { at: behind(0, U.hub + 2.3), scale: 0.97, turn: 0 },
    },
  },
};

/** Les haltes de la sphère le long du fil. */
export type MarkName = "sphere" | "shop" | "crm" | "ads" | "hub";

export interface Waypoint {
  at: Triple;
  mark?: MarkName;
}

/** Du pied du S au pôle de la pelote, puis à son centre. */
const DESCENT: Waypoint[] = [
  { at: [-1.22, -1.28, 0.1] },
  { at: [-1.02, -1.72, 0.3] },
  { at: [-0.16, -1.92, 0.45] },
  { at: [0.36, -2.14, 0.52] },
  { at: [0.2, L.sphere + 0.6, 0.34] },
  { at: [0, L.sphere, 0], mark: "sphere" },
];

/**
 * La route du fil après le S. Du CRM aux pubs, elle passe hors de l'image, puis
 * remonte derrière le téléphone : la sphère ne croise jamais un mot.
 */
export const ROUTES: Record<Orientation, Waypoint[]> = {
  landscape: [
    ...DESCENT,
    { at: [0.6, L.sphere - 0.9, 0.2] },
    { at: [2.2, L.shop + 2.4, 0.5] },
    { at: [3.3, L.shop + 1.33, 0.7], mark: "shop" },
    { at: [4.2, L.shop + 1.9, -1.4] },
    { at: [4.1, L.shop + 2.7, -4.4] },
    { at: [0.8, L.shop + 3.1, -6.8] },
    { at: behind(2.1, L.shop + 2.7, 0.2) },
    // Entre les panneaux, au-dessus de la pastille « Panier » : assez d'air
    // entre elles deux, sans monter sous la barre.
    { at: behind(2.34, L.shop + 1.85, 0.3), mark: "crm" },
    { at: behind(3.4, L.shop + 3.1, 0.1) },
    { at: behind(6.4, L.shop + 2, -0.5) },
    { at: behind(6.6, L.hub - 1.5, -0.6) },
    { at: behind(4.6, L.hub - 2.8, -0.8) },
    { at: behind(1.5, L.hub - 2.6, -1) },
    { at: behind(0.15, L.hub - 1.4, -1) },
    { at: behind(0, L.hub, -0.65), mark: "ads" },
    { at: behind(0, L.hub), mark: "hub" },
  ],
  portrait: [
    ...DESCENT,
    { at: [-0.4, U.sphere - 1.3, -0.3] },
    { at: [-1.2, U.shop + 2.1, -0.9] },
    { at: [-1.6, U.shop + 0.5, -1.4] },
    { at: [0.7, U.shop - 0.4, -1.9] },
    { at: [0.2, U.shop - 2, -1.8] },
    { at: [-1.5, U.shop - 3, -0.5] },
    { at: [-1.5, U.shop - 3.75, 1.3], mark: "shop" },
    { at: [1.2, U.shop - 2.6, -2.6] },
    // Elle monte hors du cadre, à droite des produits qui volent : elle ne
    // passe ni sur eux ni sur la pastille « Panier ».
    { at: [1.4, U.shop - 1.4, 0.9] },
    { at: [1.4, U.shop + 5.6, 0.6] },
    { at: behind(0.4, U.shop + 5.6, 0.2) },
    { at: behind(0.28, U.shop + 4.14, 0.3), mark: "crm" },
    { at: behind(1.4, U.shop + 5, 0) },
    { at: behind(4, U.shop + 3, -1) },
    { at: behind(4.4, U.hub + 2, -1) },
    { at: behind(2.8, U.hub - 3.6, -1) },
    { at: behind(0.4, U.hub - 3, -1.1) },
    { at: behind(0, U.hub - 1.4, -1.1) },
    { at: behind(0, U.hub, -0.75), mark: "ads" },
    { at: behind(0, U.hub), mark: "hub" },
  ],
};
