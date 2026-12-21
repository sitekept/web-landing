import { Box3, Mesh, Vector3, type Object3D, type PerspectiveCamera, type Scene } from "three";
import { LOGOS } from "./logo-ring";
import type { Cast } from "./types";

/**
 * Outil de contrôle : les rectangles à l'écran, en pixels CSS du canvas, des
 * logos et des appareils (coque et écran, puis pied par tranches), tels que
 * la dernière image les a dessinés. Sert à vérifier par mesure qu'aucun logo
 * ne touche un appareil ni un autre logo.
 */
export interface ProbeRect {
  name: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

const point = new Vector3();
const box = new Box3();

/** Pièces qui ne comptent pas : l'ombre au sol et le halo, dessiné en fond. */
const SKIPPED = new Set(["ombre", "lisere"]);

function project(camera: PerspectiveCamera, width: number, height: number) {
  point.project(camera);
  return [((point.x + 1) / 2) * width, ((1 - point.y) / 2) * height] as const;
}

/** Les sommets d'une pièce, à l'écran. */
function screenPoints(mesh: Mesh, camera: PerspectiveCamera, width: number, height: number) {
  const position = mesh.geometry.getAttribute("position");
  const out: [number, number][] = [];
  const step = Math.max(1, Math.floor(position.count / 6000));
  for (let i = 0; i < position.count; i += step) {
    point.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
    out.push([...project(camera, width, height)]);
  }
  return out;
}

function rectOf(name: string, points: readonly (readonly [number, number])[]): ProbeRect | null {
  if (points.length === 0) return null;
  let [x0, y0, x1, y1] = [Infinity, Infinity, -Infinity, -Infinity];
  for (const [x, y] of points) {
    x0 = Math.min(x0, x);
    y0 = Math.min(y0, y);
    x1 = Math.max(x1, x);
    y1 = Math.max(y1, y);
  }
  return { name, x0, y0, x1, y1 };
}

/**
 * Un appareil : la coque (toute la largeur), puis, en dessous, le pied en
 * tranches de 4, chacune à sa largeur réelle.
 */
function deviceRects(
  name: string,
  object: Object3D,
  camera: PerspectiveCamera,
  width: number,
  height: number
): ProbeRect[] {
  if (!object.visible) return [];
  object.updateMatrixWorld(true);
  const points: [number, number][] = [];
  object.traverse((child) => {
    if (child instanceof Mesh && !SKIPPED.has(child.name))
      points.push(...screenPoints(child, camera, width, height));
  });
  const all = rectOf(`${name}:tout`, points);
  if (!all) return [];
  // Largeur de chaque rangée de 3 px : la coque est là où elle est presque pleine.
  const rows = new Map<number, [number, number]>();
  for (const [x, y] of points) {
    const k = Math.floor(y / 3);
    const row = rows.get(k);
    rows.set(k, row ? [Math.min(row[0], x), Math.max(row[1], x)] : [x, x]);
  }
  const full = all.x1 - all.x0;
  let bottom = all.y0;
  for (const [k, [x0, x1]] of rows) if (x1 - x0 >= 0.8 * full) bottom = Math.max(bottom, (k + 1) * 3);
  const rects: ProbeRect[] = [rectOf(`${name}:coque`, points.filter(([, y]) => y <= bottom))!];
  const stand = points.filter(([, y]) => y > bottom);
  if (stand.length > 0) {
    const band = (all.y1 - bottom) / 4;
    for (let k = 0; k < 4; k++) {
      const slice = stand.filter(([, y]) => y >= bottom + k * band - 1 && y <= bottom + (k + 1) * band + 1);
      const rect = rectOf(`${name}:pied${k + 1}`, slice);
      if (rect) rects.push(rect);
    }
  }
  return rects;
}

export function probeRects(
  cast: Cast,
  camera: PerspectiveCamera,
  width: number,
  height: number,
  nav: number,
  scene: Scene
) {
  camera.updateMatrixWorld();
  const devices = [
    ...(cast.computer ? deviceRects("ordinateur", cast.computer.object, camera, width, height) : []),
    ...(cast.phone ? deviceRects("telephone", cast.phone.object, camera, width, height) : []),
  ];
  const logos: ProbeRect[] = [];
  cast.logos?.object.children.forEach((child, i) => {
    if (!(child instanceof Mesh) || !child.visible) return;
    child.updateMatrixWorld();
    box.setFromObject(child);
    const corners: [number, number][] = [];
    for (let k = 0; k < 8; k++) {
      point.set(
        k & 1 ? box.max.x : box.min.x,
        k & 2 ? box.max.y : box.min.y,
        k & 4 ? box.max.z : box.min.z
      );
      corners.push([...project(camera, width, height)]);
    }
    const rect = rectOf(LOGOS[i] ?? `logo${i}`, corners);
    if (rect) logos.push(rect);
  });
  // Les pastilles « Panier » visibles, et la sphère (son verre).
  const pills: ProbeRect[] = [];
  for (const name of ["pastille-vol", "pastille"]) {
    const mesh = scene.getObjectByName(name);
    if (!(mesh instanceof Mesh) || !mesh.visible || mesh.material.opacity <= 0.02) continue;
    mesh.updateMatrixWorld();
    box.setFromObject(mesh);
    const corners: [number, number][] = [];
    for (let k = 0; k < 8; k++) {
      point.set(
        k & 1 ? box.max.x : box.min.x,
        k & 2 ? box.max.y : box.min.y,
        k & 4 ? box.max.z : box.min.z
      );
      corners.push([...project(camera, width, height)]);
    }
    const rect = rectOf(name, corners);
    if (rect) pills.push(rect);
  }
  let sphere: ProbeRect | null = null;
  const ball = cast.sphere.object;
  if (ball.visible) {
    ball.updateMatrixWorld();
    const center = new Vector3().setFromMatrixPosition(ball.matrixWorld);
    const radius = new Vector3().setFromMatrixScale(ball.matrixWorld).x;
    const side = new Vector3().setFromMatrixColumn(camera.matrixWorld, 0).multiplyScalar(radius);
    point.copy(center);
    const [cx, cy] = project(camera, width, height);
    point.copy(center).add(side);
    const [ex, ey] = project(camera, width, height);
    const r = Math.hypot(ex - cx, ey - cy);
    sphere = { name: "sphere", x0: cx - r, y0: cy - r, x1: cx + r, y1: cy + r };
  }
  return { width, height, nav, devices, logos, pills, sphere };
}
