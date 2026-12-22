import type { Feature } from "../panel";
import type { Triple } from "../track";
import type { Orientation } from "../types";

/**
 * Les trois panneaux du CRM, posés côte à côte.
 *
 * Cotes reprises de `public/scene/ecrans/manifeste.json` (`assemblageCrm`) :
 * l'unité est la largeur du panneau « Commandes ».
 */
export interface PanelPlace {
  name: string;
  center: Triple;
  size: readonly [width: number, height: number];
  turn: number;
}

export const ORDERS = [1.08, 0.87] as const;
export const SIDE_LANDSCAPE = [0.7298, 0.4561] as const;
const SIDE_PORTRAIT = [1.125, 0.7031] as const;

export const PANELS: Record<Orientation, readonly [PanelPlace, PanelPlace, PanelPlace]> = {
  landscape: [
    { name: "crm-commandes", center: [0, 0, 0], size: ORDERS, turn: 0 },
    { name: "crm-commandes-en-attente", center: [0.864, 0.2075, 0.04], size: SIDE_LANDSCAPE, turn: -0.12 },
    { name: "crm-stock-a-ecouler", center: [0.864, -0.2075, 0.04], size: SIDE_LANDSCAPE, turn: -0.12 },
  ],
  portrait: [
    { name: "crm-commandes", center: [0, 0.64, 0], size: ORDERS, turn: 0 },
    { name: "crm-commandes-en-attente", center: [0, -0.094, 0], size: SIDE_PORTRAIT, turn: 0 },
    { name: "crm-stock-a-ecouler", center: [0, -0.712, 0], size: SIDE_PORTRAIT, turn: 0 },
  ],
};

/** Ce que montre chaque panneau, dans le même ordre. */
export const FEATURES = ["slots", "counter", "bar"] as const satisfies readonly Feature[];

/** La pastille « Panier » se range en haut à droite du même panneau. */
export const CART = { center: [0.344, 0.298, 0.014], width: 0.2 } as const;
