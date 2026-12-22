import { Box3, CatmullRomCurve3, CubicBezierCurve3, Group, Mesh, Vector3, type MeshBasicMaterial, type PerspectiveCamera, type PlaneGeometry } from "three";
import { aspectOf, createCardGeometry, createCardMaterial } from "../assets";
import { PANEL_INSET, createPanel, type Feature, type Panel } from "../panel";
import { PRODUCTS, createProduct, type Product } from "../products";
import { CAPTIONS, CAPTION_MOTION } from "../timeline";
import { clamp01, ramp, rush, settle, track, type Triple } from "../track";
import type { Orientation, Stage, StoryScene, View } from "../types";
import { PLACES } from "../world";
import { floatAt } from "./showcase";

/**
 * Scènes 3 et 4, vues des produits. Ils se détachent de la boutique, en volume,
 * s'y reposent avant que la page ne défile vers le site vitrine, puis ressortent
 * par l'arrière de l'écran pendant que la caméra tourne. Ils contournent le
 * panneau « Commandes » par la gauche, là où il n'y a pas de mot, et se posent
 * chacun dans leur case.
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

/** Ce que montre chaque panneau, dans le même ordre. */
const FEATURES = ["slots", "counter", "bar"] as const satisfies readonly Feature[];

/**
 * Aucun panneau ne descend jusqu'au texte de la scène : la pile se pose juste
 * au-dessus de lui (`View.crmFloor`). Elle s'y range de `from` à l'entrée du
 * texte, pendant que la caméra arrive. `soft` : arrondi du contact, en unités.
 */
const FLOOR = { from: 4.2, soft: 0.03 } as const;
/**
 * En portrait, la troisième carte sort de sous la deuxième, posée sur cette
 * même limite, pendant que la caméra recule. `slide` : son trajet ; `clear` :
 * l'air sous elle quand elle est pleine. En unités de scène.
 */
const THIRD = { slide: 0.18, clear: 0.1 } as const;

/** Cases du panneau « Commandes », et hauteur du produit dans chacune. */
const SLOTS = [
  { center: [-0.37, 0.118, 0.012], height: 0.123 },
  { center: [-0.37, -0.074, 0.012], height: 0.118 },
  { center: [-0.37, -0.266, 0.012], height: 0.084 },
] as const;

/** La pastille « Panier » se range en haut à droite du même panneau. */
const CART = { center: [0.344, 0.298, 0.014], width: 0.2 } as const;

/**
 * Les produits sortent de l'écran et flottent devant (`rise` : ils montent un
 * peu, pour laisser leur nom lisible). Plus tard, ils s'envolent de derrière.
 */
const POP = { from: 2.86, every: 0.09, lasts: 0.42, lift: 0.62, rise: 0.12 } as const;
const FLIGHT = { from: 3.6, every: 0.06, lasts: 1.06, settles: 0.22 } as const;
/**
 * Sur le panneau, la pastille apparaît à sa place, en fondu, une fois le panneau
 * lisible ; le compteur avance juste après.
 */
const CART_SHOWS = [4.78, 4.9] as const;
const COUNT = [4.93, 4.96] as const;
const STOCK: Record<Orientation, readonly [number, number]> = {
  landscape: [4.86, 5.3],
  portrait: [5.2, 5.5],
};

/**
 * En plein vol, derrière l'ordinateur : hauteur et profondeur de chaque
 * produit. Vus du côté pendant le virage, ils occupent le centre du cadre.
 */
const MIDAIR = [
  [0.85, -2.9],
  [-0.55, -4.2],
  [0.5, -5.4],
] as const;

/**
 * Ordre de départ : la tasse part la première et vole le plus loin, la lampe
 * la dernière, au plus près. Ils restent côte à côte, sans se croiser.
 */
const DEPARTS = [2, 1, 0] as const;

/** Air gardé sous la barre de navigation, en pixels. */
const UNDER_BAR = 8;
const box = new Box3();
const point = new Vector3();
const projected = new Vector3();

/** Hauteur à l'écran, en pixels CSS, d'un point de la scène. */
function screenY(at: Vector3, camera: PerspectiveCamera, { height }: View) {
  projected.copy(at).project(camera);
  return ((1 - projected.y) / 2) * height;
}

/**
 * De combien le bas visible d'un panneau dépasse une hauteur de l'écran, en
 * unités de scène. Négatif : il est au-dessus.
 */
function overshoot(mesh: Mesh, feature: Feature, floor: number, camera: PerspectiveCamera, view: View) {
  const [x, y] = PANEL_INSET[feature];
  mesh.updateWorldMatrix(true, false);
  let over = -Infinity;
  for (const side of [-1, 1]) {
    point.set(side * (0.5 - x), y - 0.5, 0).applyMatrix4(mesh.matrixWorld);
    const bottom = screenY(point, camera, view);
    point.y += 1;
    over = Math.max(over, (bottom - floor) / (bottom - screenY(point, camera, view)));
  }
  return over;
}

/** Le haut d'un objet à l'écran, en pixels. */
function topOf(mesh: Mesh, camera: PerspectiveCamera, view: View) {
  mesh.updateMatrixWorld();
  box.setFromObject(mesh);
  let top = Infinity;
  for (let i = 0; i < 8; i++) {
    point.set(
      i & 1 ? box.max.x : box.min.x,
      i & 2 ? box.max.y : box.min.y,
      i & 4 ? box.max.z : box.min.z
    );
    top = Math.min(top, screenY(point, camera, view));
  }
  return top;
}

/**
 * Un produit qui passe au-dessus de l'ordinateur descend juste ce qu'il faut
 * pour rester entier sous la barre de navigation.
 */
function keepUnderBar(mesh: Mesh, camera: PerspectiveCamera, view: View) {
  const top = topOf(mesh, camera, view);
  const limit = view.nav + UNDER_BAR;
  if (top >= limit) return;
  const here = screenY(mesh.position, camera, view);
  point.copy(mesh.position).setY(mesh.position.y - 1);
  const perUnit = screenY(point, camera, view) - here;
  if (perUnit > 0) mesh.position.y -= (limit - top) / perUnit;
}

/** Le point haut du vol, au-dessus de l'ordinateur : hauteur et avancée. */
const OVER: Record<Orientation, readonly [number, number]> = {
  landscape: [2.1, 0.9],
  portrait: [1.6, 1.2],
};
const departs = (i: number) => FLIGHT.from + DEPARTS[i] * FLIGHT.every;

/**
 * Jusqu'à cette part du trajet, le produit monte derrière l'ordinateur, caché
 * par lui, puis rejoint le milieu de son trajet au-dessus de l'écran.
 */
const EMERGED = 0.18;
/** Où il attend, derrière l'écran : hauteur et profondeur. */
const HIDDEN = [0.45, -0.75] as const;

/** Avancée sur le trajet : le passage au-dessus de l'écran est rapide. */
const along = track([
  [0, 0],
  [0.1, 0.25],
  [EMERGED, 0.5],
  [0.45, 0.75],
  [1, 1],
]);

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
  /** Opacité de chaque panneau, à cette image. */
  const looks = [0, 0, 0];
  let flyers: {
    product: Product;
    rise: CubicBezierCurve3;
    path: CatmullRomCurve3;
    small: number;
  }[] = [];
  /** La pastille « Panier », rangée sur le panneau. */
  let cart: {
    posed: Mesh<PlaneGeometry, MeshBasicMaterial>;
    end: Vector3;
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

      panels = places.map(({ size }, i) =>
        createPanel(geometry, faces[i], size, FEATURES[i], empty)
      );
      for (const { mesh } of panels) board.add(mesh);
      board.updateWorldMatrix(true, false);

      flyers = photos.map((photo, i) => {
        const product = createProduct(screen, photo, PRODUCTS[i]);
        object.add(product.mesh);
        // Les places vides font partie de l'écran : elles bougent avec lui.
        cast.computer?.object.add(product.patch.mesh);
        const slot = SLOTS[i];
        const start = fromShop(product.home, HIDDEN[1]).setY(shop[1] + HIDDEN[0]);
        const above = new Vector3(start.x * 0.5 + 0.3, shop[1] + 2, shop[2] - 1);
        const end = onBoard(slot.center);
        // Au-dessus de l'ordinateur, sous la barre de navigation ; il y arrive
        // par l'avant sur cette courbe, dont seule la suite sert (`EMERGED`).
        // Puis, en grand, au milieu du virage : chacun sur son couloir.
        // En portrait, le cadre est étroit : ils volent moins loin.
        const [mid, deep] = MIDAIR[i];
        const depth = portrait ? 0.62 * deep : deep;
        const path = new CatmullRomCurve3([
          start,
          new Vector3(start.x * 0.7, shop[1] + OVER[orientation][0], shop[2] + OVER[orientation][1]),
          above,
          new Vector3(0.6, shop[1] + mid, shop[2] + depth),
          end,
        ]);
        // La montée rejoint le trajet à la même vitesse : aucun à-coup.
        const speed = path.getPoint(0.5 + 1e-3).sub(path.getPoint(0.5 - 1e-3)).divideScalar(2e-3);
        const pull = (along(EMERGED + 1e-4) - along(EMERGED - 1e-4)) / 2e-4;
        const rise = new CubicBezierCurve3(
          start,
          start.clone().setY(shop[1] + 1.2),
          above.clone().addScaledVector(speed, (-pull * EMERGED) / 3),
          above
        );
        return { product, rise, path, small: slot.height * unit };
      });

      const posed = new Mesh(geometry, createCardMaterial(pill));
      posed.name = "pastille";
      posed.renderOrder = 7;
      object.add(posed);
      cart = { posed, end: onBoard(CART.center), aspect: aspectOf(pill) };
      if (cast.computer)
        await stage.renderer.compileAsync(cast.computer.object, stage.camera, stage.scene);
    },
    update({ at, showcase, time, shot }) {
      const afloat = floatAt(showcase);
      /** Décollé de la boutique, de 0 à 1. Reposé avant qu'elle ne défile. */
      const popped = (i: number) =>
        afloat * settle(at, POP.from + i * POP.every, POP.from + i * POP.every + POP.lasts);
      for (const [i, { product }] of flyers.entries()) {
        const { uniforms, mesh } = product.patch;
        const pop = popped(i);
        mesh.visible = pop > 0;
        uniforms.uEmpty.value = ramp(pop, 0, 0.05);
        uniforms.uLift.value = pop;
        uniforms.uShade.value = ramp(pop, 0, 0.2);
      }

      object.visible = at > POP.from && at < 6.02;
      if (!object.visible) return;
      // Le téléphone des pubs arrive juste dessous : les cartes montent plus
      // vite que la caméra ne descend, et s'effacent avant la navigation. Sur
      // ordinateur, elles restent à l'écran tant que le téléphone monte.
      object.position.y = portrait ? 4 * rush(at, 5.68, 6.02, 1.6) : 1.6 * rush(at, 5.7, 6.02, 1.6);
      const leaving = portrait ? 1 - ramp(at, 5.74, 5.98) : 1 - ramp(at, 5.86, 6.0);

      /** Les panneaux flottent à peine, chacun à son rythme. */
      const float = (i: number) => 0.0055 * Math.sin(time * 0.9 + i * 2.1);
      panels.forEach((panel, i) => {
        const { center: spot, turn } = places[i];
        panel.mesh.position.set(spot[0], spot[1] + float(i), spot[2]);
        panel.mesh.rotation.y = turn + 0.014 * Math.sin(time * 0.6 + i);
        // En portrait, la troisième carte attend que la caméra recule pour
        // montrer les trois : avant, elle passerait sous le texte.
        looks[i] =
          leaving *
          (portrait && i === 2
            ? at < 4.4
              ? 1 - ramp(at, 4.2, 4.36)
              : ramp(at, 5.06, 5.24)
            : 1);
      });

      const { camera, view } = stage;
      const { enter } = CAPTIONS.crm;
      // Le texte arrive de plus bas : la limite monte avec lui.
      const floor =
        view.crmFloor +
        CAPTION_MOTION.rise * (1 - settle(at, enter, enter + CAPTION_MOTION.enter));
      const over = (i: number) => overshoot(panels[i].mesh, FEATURES[i], floor, camera, view);
      // La pile entière monte du même pas ; la troisième carte du portrait, elle,
      // ne se montre qu'une fois sa place libre.
      const low = Math.max(...(portrait ? [0, 1] : [0, 1, 2]).map(over));
      object.position.y +=
        rush(at, FLOOR.from, enter) * 0.5 * (low + Math.hypot(low, FLOOR.soft));
      if (portrait && at >= 4.4) {
        const below = over(2);
        looks[2] *= 1 - ramp(below, -THIRD.clear, THIRD.slide);
        panels[2].mesh.position.y += Math.min(Math.max(below, 0), THIRD.slide) / unit;
      }
      panels.forEach((panel, i) => {
        const sweep = clamp01((((time + 4) % 7) - i * 0.28) / 1.7);
        panel.set(looks[i], 1.15 * sweep - 0.2);
      });
      panels[1].setCounter(ramp(at, ...COUNT));
      panels[2].setBar(0.12 + 0.88 * ramp(at, ...STOCK[orientation]));

      flyers.forEach(({ product, rise, path, small }, i) => {
        const { mesh, home, height } = product;
        const start = departs(i);
        const landing = start + FLIGHT.lasts;
        const way = ramp(at, start, landing);
        const pop = way > 0 ? 1 : popped(i);
        const rest = clamp01((at - landing) / FLIGHT.settles);
        /** Petit rebond à l'arrivée. */
        const bounce = Math.sin(rest * Math.PI * 2) * Math.exp(-2.6 * rest);

        if (way >= EMERGED) path.getPoint(along(way), mesh.position);
        else if (way > 0) rise.getPoint(way / EMERGED, mesh.position);
        else
          mesh.position
            .copy(fromShop(home, 0.01 + (POP.lift - 0.01) * pop))
            .setY(shop[1] + home.y + pop * POP.rise);
        mesh.position.y +=
          pop * (1 - ramp(way, 0, 0.12)) * 0.03 * Math.sin(time * 1.3 + i * 1.7);
        mesh.position.y += unit * (float(0) + 0.012 * bounce) * ramp(way, 0.9, 1);

        const near = height * (1 + 0.1 * pop);
        // Il ne grandit qu'une fois passé derrière l'écran.
        const flying = near + (BIG - near) * ramp(way, 0.2, 0.36);
        const size = (flying + (small - flying) * ramp(way, 0.52, 1)) * (1 + 0.2 * bounce);
        mesh.scale.setScalar(size);
        // Toujours de trois quarts : le volume se lit, la photo ne s'étire pas.
        const sway = pop * (1 - ramp(way, 0, 0.1)) * 0.3 * Math.sin(time * 0.9 + i * 1.4);
        mesh.rotation.set(0, shot.turn * ramp(pop, 0, 0.3) + sway + 0.5 * Math.sin(way * Math.PI * 2) * (1 - way), 0);
        mesh.rotation.z = 0.2 * Math.sin(way * Math.PI) * (i - 1 || 0.6);

        if (way > 0 && way < 0.6) keepUnderBar(mesh, stage.camera, stage.view);
        mesh.visible = pop > 0 && rest < 1;
        mesh.material.opacity = ramp(pop, 0, 0.04) * (1 - ramp(rest, 0.6, 1));
        const glow = ramp(way, 0.93, 1) * (1 - ramp(at, landing + 0.05, landing + 0.42));
        panels[0].setSlot(i, ramp(rest, 0.1, 0.5), glow);
      });

      if (!cart) return;
      const { posed, end, aspect } = cart;
      // Sur le panneau, à sa place, en fondu, à peine plus petite au début.
      const shows = ramp(at, ...CART_SHOWS);
      const size = CART.width * unit * (0.9 + 0.1 * shows);
      posed.position.copy(end);
      posed.position.y += unit * float(0);
      posed.scale.set(size, size / aspect, 1);
      posed.rotation.y = shot.turn;
      // Quand les panneaux montent vers la barre, elle s'efface avant de l'atteindre.
      const room = shows > 0 ? clamp01((topOf(posed, stage.camera, stage.view) - stage.view.nav - UNDER_BAR) / 48) : 0;
      posed.visible = shows * room > 0;
      posed.material.opacity = shows * room;
    },
    dispose() {
      geometry.dispose();
      for (const panel of panels) panel.dispose();
      for (const { product } of flyers) product.dispose();
      cart?.posed.material.dispose();
      panels = [];
      flyers = [];
      cart = null;
    },
  };
}
