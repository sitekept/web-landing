import { BufferAttribute, BufferGeometry, type Texture } from "three";
import { aspectOf } from "./assets";

/** Lignes lues dans l'image, et pas autour de l'objet. */
const ROWS = 120;
const TURNS = 24;

/**
 * Donne du volume à un objet détouré. Ligne par ligne, on lit sa largeur dans
 * l'image, et on le fait tourner sur lui-même comme un vase sur son tour : la
 * photo habille l'avant, son reflet habille l'arrière.
 *
 * Hauteur 1, centré, face vers +Z. `depth` : 1 pour un objet bien rond.
 */
export function createRelief(texture: Texture, depth: number): BufferGeometry {
  const aspect = aspectOf(texture);
  const canvas = document.createElement("canvas");
  canvas.height = ROWS * 2;
  canvas.width = Math.round(canvas.height * aspect);
  const context = canvas.getContext("2d", { willReadFrequently: true })!;
  context.drawImage(texture.image as ImageBitmap, 0, 0, canvas.width, canvas.height);
  const { data, width, height } = context.getImageData(0, 0, canvas.width, canvas.height);

  /** Bords de l'objet sur une ligne de pixels, de 0 à 1. */
  const edgesAt = (line: number): [number, number] | null => {
    let left = -1;
    let right = -1;
    for (let x = 0; x < width; x++)
      if (data[(line * width + x) * 4 + 3] > 127) {
        if (left < 0) left = x;
        right = x + 1;
      }
    return left < 0 ? null : [left / width, right / width];
  };

  const rows: { v: number; left: number; right: number }[] = [];
  for (let line = 0; line < height; line += 2) {
    const edges = edgesAt(line) ?? edgesAt(Math.min(line + 1, height - 1));
    if (edges) rows.push({ v: (line + 0.5) / height, left: edges[0], right: edges[1] });
  }

  const ring = TURNS + 1;
  const positions = new Float32Array(rows.length * ring * 3);
  const uvs = new Float32Array(rows.length * ring * 2);
  const index: number[] = [];
  rows.forEach(({ v, left, right }, row) => {
    const middle = (left + right) / 2;
    // Un rien rentré : jamais de liseré du fond au bord.
    const half = Math.max((right - left) / 2 - 0.4 / width, 0.2 / width);
    for (let k = 0; k < ring; k++) {
      const i = row * ring + k;
      const angle = (k / TURNS) * Math.PI * 2;
      const u = middle - Math.cos(angle) * half;
      positions[i * 3] = (u - 0.5) * aspect;
      positions[i * 3 + 1] = 0.5 - v;
      positions[i * 3 + 2] = Math.sin(angle) * half * aspect * depth;
      uvs[i * 2] = u;
      uvs[i * 2 + 1] = v;
      if (row === 0 || k === TURNS) continue;
      const above = i - ring;
      index.push(above, i, above + 1, above + 1, i, i + 1);
    }
  });

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new BufferAttribute(uvs, 2));
  geometry.setIndex(index);
  return geometry;
}
