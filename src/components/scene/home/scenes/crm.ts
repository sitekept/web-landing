import { CubicBezierCurve3, Group, Mesh, Vector3, type MeshBasicMaterial, type PlaneGeometry } from "three";
import { aspectOf, createCardGeometry, createCardMaterial } from "../assets";
import { createPanel, type Panel } from "../panel";
import { CART_ZONE, PRODUCTS, createProduct, onScreen, type Product } from "../products";
import { clamp01, ramp, rush, settle, type Triple } from "../track";
import type { Orientation, Stage, StoryScene } from "../types";
import { PLACES } from "../world";

/**
 * Scènes 3 et 4, vues des produits. Ils se détachent de la boutique, en volume,
 * plongent dans l'écran et ressortent par l'arrière pendant que la caméra
 * tourne. Ils contournent le panneau « Commandes » par la gauche, là où il n'y a
 * pas de mot, et se posent chacun dans leur case.
 *
 * Cotes reprises de `public/scene/ecrans/manifeste.json` (`assemblageCrm`) :
 * l'unité est la largeur du panneau « Commandes ».
 */
interface Place {
  name: string;
  center: Triple;
  size: readonly [width: number, height: number];
  turn: number;
}

const ORDERS = [1.08, 0.87] as const;
const SIDE_LANDSCAPE = [0.7298, 0.4561] as const;
const SIDE_PORTRAIT = [1.125, 0.7031] as const;

const PANELS: Record<Orientation, readonly [Place, Place, Place]> = {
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

/** Cases du panneau « Commandes », et hauteur du produit dans chacune. */
const SLOTS = [
  { center: [-0.37, 0.118, 0.012], height: 0.123 },
  { center: [-0.37, -0.074, 0.012], height: 0.118 },
  { center: [-0.37, -0.266, 0.012], height: 0.084 },
] as const;

/** La pastille « Panier » se range en haut à droite du même panneau. */
const CART = { center: [0.344, 0.298, 0.014], width: 0.2 } as const;

/**
 * Les produits sortent de l'écran, flottent devant, puis s'envolent. `rise` :
 * ils montent un peu, pour laisser leur nom lisible.
 */
const POP = { from: 2.86, every: 0.09, lasts: 0.42, lift: 0.62, rise: 0.12 } as const;
const FLIGHT = { from: 3.66, every: 0.06, lasts: 1.06, settles: 0.22 } as const;
/** La pastille suit les produits, et le compteur avance quand elle arrive. */
const CART_FLIGHT = { pop: 3.42, from: 3.82, lasts: 1.08 } as const;
const COUNT = [4.94, 5.12] as const;
const STOCK: Record<Orientation, readonly [number, number]> = {
  landscape: [4.86, 5.3],
  portrait: [5.42, 5.7],
};

/** Hauteur d'un produit en plein vol, en unités de scène. */
const BIG = 1.66;

export function createCrm(stage: Stage): StoryScene {
  const { cast, orientation, quality, locale } = stage;
  const { at: center, scale: unit } = PLACES[orientation].crm;
  const { at: shop } = PLACES[orientation].computer;
  const portrait = orientation === "portrait";
  const object = new Group();
  const geometry = createCardGeometry();
  const board = new Group();
  board.position.set(...center);
  board.rotation.y = Math.PI;
  board.scale.setScalar(unit);
  object.add(board);

  const places = PANELS[orientation];
  let panels: Panel[] = [];
  let flyers: { product: Product; path: CubicBezierCurve3; small: number }[] = [];
  let cart: {
    mesh: Mesh<PlaneGeometry, MeshBasicMaterial>;
    path: CubicBezierCurve3;
    aspect: number;
  } | null = null;

  /** Du panneau à la scène. */
  const onBoard = ([x, y, z]: Triple) =>
    board.localToWorld(new Vector3(x, y + places[0].center[1], z));
  const fromShop = (point: Vector3, z: number) =>
    new Vector3(shop[0] + point.x, shop[1] + point.y, shop[2] + z);

  return {
    object,
    async prepare() {
      const suffix = quality === "low" ? "-mobile" : "";
      const local = (name: string) =>
        stage.texture(`ecrans/${name}-${locale}${suffix}.webp`);
      const [empty, screen, pill, ...faces] = await Promise.all([
        local("crm-commandes-vide"),
        local("boutique-ordinateur"),
        local("pastille-panier"),
        ...places.map(({ name }) => local(name)),
      ]);
      const photos = await Promise.all(
        PRODUCTS.map(({ name }) => stage.texture(`ecrans/${name}${suffix}.webp`))
      );

      const features = ["slots", "counter", "bar"] as const;
      panels = places.map(({ size }, i) =>
        createPanel(geometry, faces[i], size, features[i], empty)
      );
      for (const { mesh } of panels) board.add(mesh);
      board.updateWorldMatrix(true, false);

      flyers = photos.map((photo, i) => {
        const product = createProduct(screen, photo, PRODUCTS[i]);
        object.add(product.mesh);
        // Les places vides font partie de l'écran : elles bougent avec lui.
        cast.computer?.object.add(product.patch.mesh);
        const slot = SLOTS[i];
        const start = fromShop(product.home, POP.lift);
        start.y += POP.rise;
        const end = onBoard(slot.center);
        const path = new CubicBezierCurve3(
          start,
          new Vector3(start.x * 0.75 + 0.5, start.y + 0.35, -3.4),
          new Vector3(end.x + 2.1, end.y + 0.12, end.z - 1.9),
          end
        );
        return { product, path, small: slot.height * unit };
      });

      const mesh = new Mesh(geometry, createCardMaterial(pill));
      mesh.renderOrder = 7;
      object.add(mesh);
      const start = fromShop(onScreen(CART_ZONE), 0.35);
      const end = onBoard(CART.center);
      cart = {
        mesh,
        aspect: aspectOf(pill),
        // Par-dessus le panneau : elle ne croise pas le mot « Commandes ».
        path: new CubicBezierCurve3(
          start,
          new Vector3(start.x + 0.4, Math.max(start.y, end.y) + 1.5, -3.6),
          new Vector3(end.x + 0.3, end.y + 1.9, end.z - 1.2),
          end
        ),
      };
      if (cast.computer)
        await stage.renderer.compileAsync(cast.computer.object, stage.camera, stage.scene);
    },
    update({ at, time, shot }) {
      for (const [i, { product }] of flyers.entries()) {
        const { uniforms, mesh } = product.patch;
        const pop = settle(at, POP.from + i * POP.every, POP.from + i * POP.every + POP.lasts);
        const leave = ramp(at, FLIGHT.from + i * FLIGHT.every, FLIGHT.from + 0.17 + i * FLIGHT.every);
        mesh.visible = pop > 0 && at < 4.8;
        uniforms.uEmpty.value = ramp(pop, 0, 0.05);
        uniforms.uLift.value = pop * (1 - leave);
        uniforms.uShade.value = ramp(pop, 0, 0.2) * (1 - ramp(leave, 0.55, 1));
      }

      object.visible = at > POP.from && at < 6.45;
      if (!object.visible) return;
      // En portrait, le téléphone des pubs arrive juste dessous : les cartes
      // finissent de monter plus vite que la caméra ne descend.
      object.position.y = portrait ? 4 * rush(at, 5.72, 6.4, 1.6) : 0;

      /** Les panneaux flottent à peine, chacun à son rythme. */
      const float = (i: number) => 0.0055 * Math.sin(time * 0.9 + i * 2.1);
      panels.forEach((panel, i) => {
        const { center: spot, turn } = places[i];
        panel.mesh.position.set(spot[0], spot[1] + float(i), spot[2]);
        panel.mesh.rotation.y = turn + 0.014 * Math.sin(time * 0.6 + i);
        // En portrait, la troisième carte attend que l'image ait glissé jusqu'à
        // elle : avant, elle passerait sous le texte.
        const shown =
          portrait && i === 2
            ? at < 4.4
              ? 1 - ramp(at, 4.2, 4.36)
              : ramp(at, 5.36, 5.5)
            : 1;
        const sweep = clamp01((((time + 4) % 7) - i * 0.28) / 1.7);
        panel.set(shown, 1.15 * sweep - 0.2);
      });
      panels[1].setCounter(ramp(at, ...COUNT));
      panels[2].setBar(0.12 + 0.88 * ramp(at, ...STOCK[orientation]));

      flyers.forEach(({ product, path, small }, i) => {
        const { mesh, home, height } = product;
        const pop = settle(at, POP.from + i * POP.every, POP.from + i * POP.every + POP.lasts);
        const start = FLIGHT.from + i * FLIGHT.every;
        const landing = start + FLIGHT.lasts;
        const way = ramp(at, start, landing);
        const rest = clamp01((at - landing) / FLIGHT.settles);
        /** Petit rebond à l'arrivée. */
        const bounce = Math.sin(rest * Math.PI * 2) * Math.exp(-2.6 * rest);

        if (way > 0) path.getPoint(way, mesh.position);
        else
          mesh.position
            .copy(fromShop(home, 0.01 + (POP.lift - 0.01) * pop))
            .setY(shop[1] + home.y + pop * POP.rise);
        mesh.position.y +=
          pop * (1 - ramp(way, 0, 0.12)) * 0.03 * Math.sin(time * 1.3 + i * 1.7);
        mesh.position.y += unit * (float(0) + 0.012 * bounce) * ramp(way, 0.9, 1);

        const near = height * (1 + 0.1 * pop);
        const flying = near + (BIG - near) * ramp(way, 0.02, 0.34);
        const size = (flying + (small - flying) * ramp(way, 0.52, 1)) * (1 + 0.2 * bounce);
        mesh.scale.setScalar(size);
        // Toujours de trois quarts : le volume se lit, la photo ne s'étire pas.
        const sway = pop * (1 - ramp(way, 0, 0.1)) * 0.3 * Math.sin(time * 0.9 + i * 1.4);
        mesh.rotation.set(0, shot.turn * ramp(pop, 0, 0.3) + sway + 0.5 * Math.sin(way * Math.PI * 2) * (1 - way), 0);
        mesh.rotation.z = 0.2 * Math.sin(way * Math.PI) * (i - 1 || 0.6);

        mesh.visible = pop > 0 && rest < 1;
        mesh.material.opacity = ramp(pop, 0, 0.04) * (1 - ramp(rest, 0.6, 1));
        const glow = ramp(way, 0.93, 1) * (1 - ramp(at, landing + 0.05, landing + 0.42));
        panels[0].setSlot(i, ramp(rest, 0.1, 0.5), glow);
      });

      if (!cart) return;
      const { mesh, path, aspect } = cart;
      const out = settle(at, CART_FLIGHT.pop, CART_FLIGHT.pop + 0.25);
      const way = ramp(at, CART_FLIGHT.from, CART_FLIGHT.from + CART_FLIGHT.lasts);
      const rest = clamp01((at - CART_FLIGHT.from - CART_FLIGHT.lasts) / FLIGHT.settles);
      const bounce = Math.sin(rest * Math.PI * 2) * Math.exp(-2.6 * rest);
      path.getPoint(way, mesh.position);
      mesh.position.z -= 0.34 * (1 - out) * (1 - way);
      mesh.position.y += unit * float(0) * ramp(way, 0.9, 1);
      const home = 0.56;
      const flying = home + (1.5 - home) * ramp(way, 0.05, 0.45);
      const width = (flying + (CART.width * unit - flying) * ramp(way, 0.55, 1)) * (1 + 0.16 * bounce);
      mesh.scale.set(width, width / aspect, 1);
      mesh.rotation.y = shot.turn;
      mesh.visible = out > 0;
      mesh.material.opacity = ramp(out, 0, 0.5);
    },
    dispose() {
      geometry.dispose();
      for (const panel of panels) panel.dispose();
      for (const { product } of flyers) product.dispose();
      cart?.mesh.material.dispose();
      panels = [];
      flyers = [];
      cart = null;
    },
  };
}
