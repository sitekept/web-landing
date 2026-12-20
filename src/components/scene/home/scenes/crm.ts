import {
  Group,
  Mesh,
  Vector3,
  type MeshBasicMaterial,
  type PlaneGeometry,
} from "three";
import { aspectOf, createCardGeometry, createCardMaterial } from "../assets";
import { ramp, rush, settle } from "../track";
import type { Orientation, Stage, StoryScene } from "../types";
import type { Triple } from "../track";
import { PLACES } from "../world";

/**
 * Scène 4, en ébauche : les produits sortent par l'arrière de l'ordinateur, la
 * caméra tourne, les panneaux du CRM apparaissent et les produits s'y posent.
 *
 * Cotes reprises de `public/scene/ecrans/manifeste.json` (`assemblageCrm`) :
 * l'unité est la largeur du panneau « Commandes ».
 */
type Card = Mesh<PlaneGeometry, MeshBasicMaterial>;

interface Panel {
  name: string;
  center: Triple;
  size: readonly [width: number, height: number];
  turn: number;
}

const ORDERS = [1.08, 0.87] as const;
const SIDE_LANDSCAPE = [0.7298, 0.4561] as const;
const SIDE_PORTRAIT = [1.125, 0.7031] as const;

const PANELS: Record<Orientation, Panel[]> = {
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

/** Où chaque produit se pose, dans le panneau « Commandes ». */
const LANDINGS = [
  { name: "produit-lampe", center: [-0.37, 0.118, 0.01] },
  { name: "produit-vase", center: [-0.37, -0.074, 0.01] },
  { name: "produit-tasse", center: [-0.37, -0.266, 0.01] },
] as const;
const LANDING_SIZE = 0.148;

/** Départ du premier produit, écart entre deux, durée du vol. */
const FLIGHT = { from: 4.5, every: 0.1, lasts: 0.95 } as const;

export function createCrm(stage: Stage): StoryScene {
  const { orientation, quality, locale } = stage;
  const { at: center, scale: unit } = PLACES[orientation].crm;
  const object = new Group();
  const geometry = createCardGeometry();
  const board = new Group();
  board.position.set(...center);
  board.rotation.y = Math.PI;
  board.scale.setScalar(unit);
  object.add(board);

  let filledBoard: Card | null = null;
  let stock: Card | null = null;
  const flyers: {
    mesh: Card;
    from: Vector3;
    over: Vector3;
    to: Vector3;
    width: number;
    aspect: number;
  }[] = [];
  const a = new Vector3();
  const b = new Vector3();

  return {
    object,
    async prepare() {
      const suffix = quality === "low" ? "-mobile" : "";
      const local = (name: string) =>
        stage.texture(`ecrans/${name}-${locale}${suffix}.webp`);
      const panels = PANELS[orientation];
      const [empty, ...faces] = await Promise.all([
        local("crm-commandes-vide"),
        ...panels.map(({ name }) => local(name)),
      ]);
      const products = await Promise.all(
        LANDINGS.map(({ name }) => stage.texture(`ecrans/${name}${suffix}.webp`))
      );

      const addPanel = ({ center: at, size, turn }: Panel, map = empty) => {
        const mesh = new Mesh(geometry, createCardMaterial(map));
        mesh.position.set(...at);
        mesh.rotation.y = turn;
        mesh.scale.set(size[0], size[1], 1);
        mesh.renderOrder = 3;
        board.add(mesh);
        return mesh;
      };
      // Le panneau vide d'abord ; le même, rempli, se fond par-dessus.
      addPanel(panels[0]);
      panels.forEach((panel, i) => {
        const mesh = addPanel(panel, faces[i]);
        if (i === 0) {
          mesh.renderOrder = 4;
          filledBoard = mesh;
        }
        if (i === 2) stock = mesh;
      });

      const rise = orientation === "portrait" ? 0.64 : 0;
      board.updateWorldMatrix(true, false);
      products.forEach((texture, i) => {
        const [x, y, z] = LANDINGS[i].center;
        const mesh = new Mesh(geometry, createCardMaterial(texture));
        mesh.renderOrder = 6;
        object.add(mesh);
        const to = new Vector3(x, y + rise, z).applyMatrix4(board.matrixWorld);
        const from = new Vector3((i - 1) * 1.3, center[1] + 0.2 - 0.5 * i, -0.2);
        const over = new Vector3(1.6 - 0.9 * i, center[1] + 1.1 - 0.9 * i, -3.2);
        const aspect = aspectOf(texture);
        flyers.push({ mesh, from, over, to, aspect, width: LANDING_SIZE * unit });
      });
    },
    update({ at, shot }) {
      object.visible = at > FLIGHT.from - 0.1 && at < 7.6;
      if (!object.visible) return;
      // En portrait, le téléphone des pubs arrive juste dessous : les cartes
      // finissent de monter plus vite que la caméra ne descend.
      object.position.y = orientation === "portrait" ? 4 * rush(at, 6.6, 7.3, 1.6) : 0;
      const filled = ramp(
        at,
        FLIGHT.from + FLIGHT.lasts,
        FLIGHT.from + FLIGHT.lasts + 2 * FLIGHT.every
      );
      if (filledBoard) {
        filledBoard.material.opacity = filled;
        filledBoard.visible = filled > 0;
      }
      // En portrait, la troisième carte attend que l'image ait glissé jusqu'à
      // elle : avant, elle passerait sous le texte.
      if (stock && orientation === "portrait")
        stock.material.opacity = at < 5.24 ? 1 - ramp(at, 5.1, 5.24) : ramp(at, 6.16, 6.34);
      flyers.forEach(({ mesh, from, over, to, width, aspect }, i) => {
        const start = FLIGHT.from + i * FLIGHT.every;
        const way = ramp(at, start, start + FLIGHT.lasts);
        a.lerpVectors(from, over, way);
        b.lerpVectors(over, to, way);
        mesh.position.lerpVectors(a, b, way);
        mesh.rotation.y = shot.turn;
        // Grand pendant le vol, à la taille de sa vignette à l'arrivée.
        const big = 1.5 * settle(at, start, start + 0.18, 2);
        const size = big + (width * Math.min(1, 1.15 * aspect) / Math.sqrt(aspect) * 0.8 - big) * rush(way, 0.35, 1, 2);
        mesh.scale.set(size * Math.sqrt(aspect), size / Math.sqrt(aspect), 1);
        mesh.visible = way > 0 && filled < 1;
        mesh.material.opacity = 1 - filled;
      });
    },
    dispose() {
      geometry.dispose();
      board.traverse((child) => {
        if (child instanceof Mesh) (child.material as MeshBasicMaterial).dispose();
      });
      for (const { mesh } of flyers) mesh.material.dispose();
    },
  };
}
