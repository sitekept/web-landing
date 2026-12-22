import { CatmullRomCurve3, Color, Vector3 } from "three";
import { buildLogoRails } from "../sphere/logo-rails";
import { logoColorAt } from "../sphere/palette";
import type { Orientation } from "./types";
import { ROUTES, type MarkName } from "./world";

/**
 * Le chemin du fil, d'un seul tenant : le S du logo, de la pointe du haut au
 * pied, puis la route qui relie les scènes. Chaque point est repéré par `s`, la
 * longueur de fil depuis la pointe du haut. Dérouler le S, c'est faire glisser
 * le fil le long de ce chemin : il se vide par le haut et file par le pied.
 */
export interface RouteSamples {
  count: number;
  /** Nombre d'échantillons pris par le S. */
  logoCount: number;
  positions: Float32Array;
  /** Repère du tube : deux vecteurs unitaires en travers du fil. */
  sides: Float32Array;
  ups: Float32Array;
  /** Du milieu vers le bord du S ; nul sur la route. */
  halves: Float32Array;
  logoColors: Float32Array;
  lengths: Float32Array;
  /** 0 à 1 sur le S, puis continue au même rythme de couleur. */
  params: Float32Array;
}

export interface Route {
  samples: RouteSamples;
  /** Longueur du S. */
  logoLength: number;
  length: number;
  /** Longueur de fil à un point nommé de la route. */
  marks: Record<MarkName, number>;
  pointAt(s: number, target: Vector3): Vector3;
}

/** Pas entre deux échantillons de la route, en unités de scène. */
const STEP = 0.045;
/** Cycles de couleur par unité de longueur, sur la route. */
const TINT_PACE = 0.1;

export function buildRoute(orientation: Orientation, logoSamples: number): Route {
  const rails = buildLogoRails(logoSamples);
  const path: Vector3[] = [];
  for (let i = 0; i < logoSamples; i++)
    path.push(new Vector3(rails.centers[i * 2], rails.centers[i * 2 + 1], 0));
  const foot = path[path.length - 1];

  // Un point du S avant le pied : la route repart dans sa direction.
  const waypoints = ROUTES[orientation];
  const before = path[Math.round(logoSamples * 0.94)];
  const curve = new CatmullRomCurve3(
    [before, foot, ...waypoints.map(({ at }) => new Vector3(...at))],
    false,
    "centripetal"
  );
  const spans = waypoints.length + 1;

  const markIndex = new Map<string, number>();
  const point = new Vector3();
  for (let span = 1; span < spans; span++) {
    const rough = curve
      .getPoint(span / spans, new Vector3())
      .distanceTo(curve.getPoint((span + 1) / spans, point));
    const steps = Math.max(6, Math.ceil((rough * 1.15) / STEP));
    for (let k = 1; k <= steps; k++)
      path.push(curve.getPoint((span + k / steps) / spans, new Vector3()));
    const { mark } = waypoints[span - 1];
    if (mark) markIndex.set(mark, path.length - 1);
  }

  const count = path.length;
  const samples: RouteSamples = {
    count,
    logoCount: logoSamples,
    positions: new Float32Array(count * 3),
    sides: new Float32Array(count * 3),
    ups: new Float32Array(count * 3),
    halves: new Float32Array(count * 2),
    logoColors: new Float32Array(count * 3),
    lengths: new Float32Array(count),
    params: new Float32Array(count),
  };

  for (let i = 1; i < count; i++)
    samples.lengths[i] = samples.lengths[i - 1] + path[i].distanceTo(path[i - 1]);
  const logoLength = samples.lengths[logoSamples - 1];

  const tangent = new Vector3();
  const up = new Vector3(0, 0, 1);
  const side = new Vector3();
  const color = new Color();
  for (let i = 0; i < count; i++) {
    const onLogo = i < logoSamples;
    tangent
      .subVectors(path[Math.min(i + 1, count - 1)], path[Math.max(i - 1, 0)])
      .normalize();
    // Le repère est transporté de proche en proche : le tube ne se tord pas.
    if (onLogo) up.set(0, 0, 1);
    side.crossVectors(up, tangent).normalize();
    up.crossVectors(tangent, side).normalize();

    path[i].toArray(samples.positions, i * 3);
    side.toArray(samples.sides, i * 3);
    up.toArray(samples.ups, i * 3);
    const u = onLogo
      ? rails.params[i]
      : 1 + (samples.lengths[i] - logoLength) * TINT_PACE;
    samples.params[i] = u;
    logoColorAt(Math.min(u, 1), color).toArray(samples.logoColors, i * 3);
    if (onLogo) {
      samples.halves[i * 2] = rails.halfWidths[i * 2];
      samples.halves[i * 2 + 1] = rails.halfWidths[i * 2 + 1];
    }
  }

  const { lengths } = samples;
  const marks = Object.fromEntries(
    [...markIndex].map(([name, index]) => [name, lengths[index]])
  ) as Record<MarkName, number>;

  return {
    samples,
    logoLength,
    length: lengths[count - 1],
    marks,
    pointAt(s, target) {
      let low = 0;
      let high = count - 1;
      if (s <= 0) return target.copy(path[0]);
      if (s >= lengths[high]) return target.copy(path[high]);
      while (high - low > 1) {
        const middle = (low + high) >> 1;
        if (lengths[middle] <= s) low = middle;
        else high = middle;
      }
      const t = (s - lengths[low]) / (lengths[high] - lengths[low] || 1);
      return target.lerpVectors(path[low], path[high], t);
    },
  };
}
