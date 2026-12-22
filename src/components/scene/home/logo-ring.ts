import { Group, Mesh, Vector3, type Texture } from "three";
import { aspectOf, createCardGeometry, createCardMaterial } from "./assets";

/** Les six logos, dans l'ordre où ils se suivent sur l'anneau. */
export const LOGOS = [
  "meta",
  "tiktok",
  "googleads",
  "instagram",
  "muse",
  "linkedin",
] as const;

/** Côté du carré de même surface que chaque logo, en unités de scène. */
const SIZE = 0.74;

/**
 * Arrête un lien au bord du logo : certains ont des jours, et un fil qui
 * passerait derrière se verrait au travers.
 */
export function stopAtLogo(end: Vector3, from: Vector3, scale: number) {
  const away = end.distanceTo(from);
  return end.lerp(from, Math.min(1, (0.56 * SIZE * scale) / Math.max(away, 1e-4)));
}

/** Courbure d'un lien : il part vers le haut ou le bas, puis s'ouvre. Il reste en retrait. */
export const bendLink = (from: Vector3, to: Vector3, target: Vector3) =>
  target.set(
    from.x + (to.x - from.x) * 0.42,
    from.y + (to.y - from.y) * 0.95,
    from.z
  );

export interface LogoRing {
  object: Group;
  /**
   * Place un logo. Il reste toujours face à la caméra, jamais déformé. `light` :
   * 1 pour ses vraies couleurs, moins quand la sphère aspire la lumière.
   */
  set(index: number, position: Vector3, scale: number, turn: number, light?: number): void;
  /** Largeur du logo `index` à l'échelle 1, en unités de scène. */
  widthOf(index: number): number;
  /** Hauteur du logo `index` à l'échelle 1, en unités de scène. */
  heightOf(index: number): number;
  hide(): void;
  dispose(): void;
}

/** Les logos officiels : à plat, sans rond, sans effet, aux bonnes couleurs. */
export function createLogoRing(textures: Texture[]): LogoRing {
  const object = new Group();
  object.name = "logos";
  const geometry = createCardGeometry();
  const logos = textures.map((texture) => {
    const mesh = new Mesh(geometry, createCardMaterial(texture));
    mesh.material.alphaTest = 0.01;
    mesh.renderOrder = 5;
    object.add(mesh);
    // À surface égale, un logo large et un logo haut pèsent pareil à l'œil.
    const aspect = aspectOf(texture);
    return { mesh, width: SIZE * Math.sqrt(aspect), height: SIZE / Math.sqrt(aspect) };
  });

  return {
    object,
    set(index, position, scale, turn, light = 1) {
      const { mesh, width, height } = logos[index];
      mesh.visible = scale > 0.001;
      mesh.position.copy(position);
      mesh.rotation.y = turn;
      mesh.scale.set(width * scale, height * scale, 1);
      mesh.material.color.setScalar(light);
    },
    widthOf(index) {
      return logos[index].width;
    },
    heightOf(index) {
      return logos[index].height;
    },
    hide() {
      for (const { mesh } of logos) mesh.visible = false;
    },
    dispose() {
      geometry.dispose();
      for (const { mesh } of logos) mesh.material.dispose();
    },
  };
}
