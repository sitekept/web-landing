/**
 * Courbes passant par des clés `[moment, valeur]`. Interpolation cubique
 * monotone (Fritsch-Carlson) : le mouvement ne s'arrête pas à chaque clé, et ne
 * dépasse jamais les valeurs données. Deux clés égales font un palier.
 *
 * Aucune mémoire : la valeur ne dépend que du moment demandé.
 */
export type Key = readonly [at: number, value: number];
export type Track = (at: number) => number;

export function track(keys: readonly Key[]): Track {
  const count = keys.length;
  const last = count - 1;
  if (count === 1) return () => keys[0][1];

  const gaps = new Float64Array(last);
  const slopes = new Float64Array(last);
  for (let i = 0; i < last; i++) {
    gaps[i] = keys[i + 1][0] - keys[i][0];
    if (gaps[i] <= 0)
      throw new Error(`Clés dans le désordre vers ${keys[i + 1][0]}`);
    slopes[i] = (keys[i + 1][1] - keys[i][1]) / gaps[i];
  }

  // Vitesse à chaque clé : nulle aux extrémités, aux sommets et aux paliers.
  const speeds = new Float64Array(count);
  for (let i = 1; i < last; i++) {
    const before = slopes[i - 1];
    const after = slopes[i];
    if (before * after <= 0) continue;
    const a = 2 * gaps[i] + gaps[i - 1];
    const b = gaps[i] + 2 * gaps[i - 1];
    speeds[i] = (a + b) / (a / before + b / after);
  }

  return (at) => {
    if (at <= keys[0][0]) return keys[0][1];
    if (at >= keys[last][0]) return keys[last][1];
    let i = 0;
    while (at > keys[i + 1][0]) i++;
    const gap = gaps[i];
    const t = (at - keys[i][0]) / gap;
    const t2 = t * t;
    const t3 = t2 * t;
    return (
      (2 * t3 - 3 * t2 + 1) * keys[i][1] +
      (t3 - 2 * t2 + t) * gap * speeds[i] +
      (3 * t2 - 2 * t3) * keys[i + 1][1] +
      (t3 - t2) * gap * speeds[i + 1]
    );
  };
}

export type Triple = readonly [x: number, y: number, z: number];

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** 0 avant `from`, 1 après `to`, adouci entre les deux. */
export function ramp(at: number, from: number, to: number): number {
  const t = clamp01((at - from) / (to - from));
  return t * t * (3 - 2 * t);
}

/** Départ lent, arrivée franche. */
export function rush(at: number, from: number, to: number, power = 3): number {
  return clamp01((at - from) / (to - from)) ** power;
}

/** Départ franc, arrivée amortie. */
export function settle(at: number, from: number, to: number, power = 3): number {
  return 1 - (1 - clamp01((at - from) / (to - from))) ** power;
}
