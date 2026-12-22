import { Group, Mesh, type MeshBasicMaterial, type PlaneGeometry } from "three";
import type { BannerFormat } from "@/components/site/service-banner/frames";
import { aspectOf, createCardGeometry, createCardMaterial } from "../../home/assets";
import { createPanel, type Panel } from "../../home/panel";
import { CART, FEATURES, ORDERS, PANELS, SIDE_LANDSCAPE, type PanelPlace } from "../../home/scenes/crm-board";
import { clamp01 } from "../../home/track";
import { LEVELS, PLACES, behind } from "../../home/world";
import type { BannerStage, Subject } from "../types";

const { shop } = LEVELS.landscape;
const { at: center, scale: unit } = PLACES.landscape.crm;

/** Sur téléphone : « Commandes » sur toute la largeur, les deux autres dessous. */
const HALF = 0.73;
const small = [SIDE_LANDSCAPE[0] * HALF, SIDE_LANDSCAPE[1] * HALF] as const;
const LOW = -(ORDERS[1] + small[1]) / 2 + 0.008;
const [orders, waiting, stock] = PANELS.landscape;
const SPOTS: Record<BannerFormat, readonly PanelPlace[]> = {
  wide: PANELS.landscape,
  compact: [
    orders,
    { ...waiting, center: [-0.267, LOW, 0.02], size: small, turn: 0 },
    { ...stock, center: [0.267, LOW, 0.02], size: small, turn: 0 },
  ],
};

/** Page « CRM » : les trois panneaux, les produits rangés dans « Commandes ». */
export function createCrmPanels({ quality, locale, texture }: BannerStage): Subject {
  const object = new Group();
  const geometry = createCardGeometry();
  const board = new Group();
  board.position.set(...center);
  board.rotation.y = Math.PI;
  board.scale.setScalar(unit);
  object.add(board);
  let panels: Panel[] = [];
  let cart: Mesh<PlaneGeometry, MeshBasicMaterial> | null = null;

  return {
    object,
    target: {
      wide: behind(1.8, shop),
      compact: behind(0, shop - 0.78),
    },
    turn: 180 + 7,
    tilt: 2,
    async prepare() {
      const suffix = quality === "low" ? "-mobile" : "";
      const local = (name: string) => texture(`ecrans/${name}-${locale}${suffix}.webp`);
      const [empty, pill, ...faces] = await Promise.all([
        local("crm-commandes-vide"),
        local("pastille-panier"),
        ...PANELS.landscape.map(({ name }) => local(name)),
      ]);
      panels = FEATURES.map((feature, i) =>
        createPanel(geometry, faces[i], PANELS.landscape[i].size, feature, empty)
      );
      for (const { mesh } of panels) board.add(mesh);
      // Les trois commandes ont leur produit.
      for (let slot = 0; slot < 3; slot++) panels[0].setSlot(slot, 1, 0);
      cart = new Mesh(geometry, createCardMaterial(pill));
      cart.renderOrder = 7;
      cart.scale.set(CART.width / ORDERS[0], CART.width / ORDERS[1] / aspectOf(pill), 1);
      cart.position.set(CART.center[0] / ORDERS[0], CART.center[1] / ORDERS[1], CART.center[2]);
      panels[0].mesh.add(cart);
    },
    update({ format, time, life }) {
      panels.forEach((panel, i) => {
        const { center: at, size, turn } = SPOTS[format][i];
        const { mesh } = panel;
        const float = 0.0055 * life * Math.sin(time * 0.9 + i * 2.1);
        mesh.position.set(at[0], at[1] + float, at[2]);
        mesh.scale.set(size[0], size[1], 1);
        mesh.rotation.y = turn + 0.014 * life * Math.sin(time * 0.6 + i);

        // Un reflet passe de temps en temps.
        const passing = clamp01((((time + 3) % 7) - i * 0.28) / 1.7);
        panel.set(1, 1.15 * passing - 0.2);
      });
    },
    dispose() {
      geometry.dispose();
      for (const panel of panels) panel.dispose();
      cart?.material.dispose();
    },
  };
}
