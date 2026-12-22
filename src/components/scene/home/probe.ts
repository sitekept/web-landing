import { Box3, Mesh, Vector3, type Object3D, type PerspectiveCamera, type Scene } from "three";
import { LOGOS } from "./logo-ring";
import { PANEL_INSET, type Feature } from "./panel";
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
  // Le téléphone entier, halo compris : sa boîte englobante.
  let phoneBox: ProbeRect | null = null;
  if (cast.phone?.object.visible) {
    cast.phone.object.updateMatrixWorld(true);
    box.setFromObject(cast.phone.object);
    const corners: [number, number][] = [];
    for (let k = 0; k < 8; k++) {
      point.set(
        k & 1 ? box.max.x : box.min.x,
        k & 2 ? box.max.y : box.min.y,
        k & 4 ? box.max.z : box.min.z
      );
      corners.push([...project(camera, width, height)]);
    }
    phoneBox = rectOf("telephone-boite", corners);
  }
  // Les fils visibles (groupe et parents visibles) : points le long de la
  // partie tirée, et présence.
  const links: (ProbeRect & { index: number; count: number; show: number })[] = [];
  scene.traverseVisible((object) => {
    if (object.name !== "liens" || !(object instanceof Mesh)) return;
    const material = object.material as { uniforms?: Record<string, { value: unknown }> };
    const u = material.uniforms;
    if (!u?.uFrom) return;
    const from = u.uFrom.value as Vector3[];
    const bend = u.uBend.value as Vector3[];
    const to = u.uTo.value as Vector3[];
    const grow = u.uGrow.value as number[];
    const show = (u.uShow?.value as number[] | undefined) ?? from.map(() => 1);
    object.updateMatrixWorld();
    from.forEach((start, index) => {
      if (grow[index] <= 0 || show[index] <= 0) return;
      const corners: [number, number][] = [];
      for (let k = 0; k <= 16; k++) {
        const t = (k / 16) * Math.min(grow[index], 1);
        const s = 1 - t;
        point
          .copy(start)
          .multiplyScalar(s * s)
          .addScaledVector(bend[index], 2 * s * t)
          .addScaledVector(to[index], t * t)
          .applyMatrix4(object.matrixWorld);
        corners.push([...project(camera, width, height)]);
      }
      const rect = rectOf(`lien${index}`, corners);
      if (rect) links.push({ ...rect, index, count: from.length, show: show[index] });
    });
  });
  // Les panneaux du CRM visibles, et leur opacité : ce qui se voit de l'image,
  // liseré et halo compris, sans sa marge transparente.
  const panels: (ProbeRect & { opacity: number })[] = [];
  for (const feature of Object.keys(PANEL_INSET) as Feature[]) {
    const mesh = scene.getObjectByName(`panneau-${feature}`);
    if (!(mesh instanceof Mesh) || !mesh.visible || !mesh.parent?.parent?.visible) continue;
    mesh.updateWorldMatrix(true, false);
    const [x, y] = PANEL_INSET[feature];
    const corners: [number, number][] = [];
    for (let k = 0; k < 4; k++) {
      point
        .set((k & 1 ? 1 : -1) * (0.5 - x), (k & 2 ? 1 : -1) * (0.5 - y), 0)
        .applyMatrix4(mesh.matrixWorld);
      corners.push([...project(camera, width, height)]);
    }
    const rect = rectOf(mesh.name, corners);
    if (rect) panels.push({ ...rect, opacity: mesh.material.uniforms.uOpacity.value });
  }
  return { width, height, nav, devices, logos, pills, sphere, phoneBox, links, panels };
}
