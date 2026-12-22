import { Color } from "three";

/**
 * Couleurs de la scène 3D. Le fond bleu marine se change ICI et nulle part
 * ailleurs : `marine` est la teinte de référence, les deux autres en font le
 * léger relief (halo au centre, bords plus profonds).
 */
export const MARINE = {
  marine: "#13234d",
  halo: "#182d62",
  bord: "#0f1c40",
} as const;

/** Le fil : cœur presque blanc, puis du cyan fluo au violet. */
export const NEON = {
  coeur: "#f3f8ff",
  bleu: "#2ee6ff",
  violet: "#8a5cff",
} as const;

/**
 * Le corps du verre : un bleu franc. Le cyan du fil, dilué sur le bleu marine,
 * tournerait au vert d'eau ; il est gardé pour le liseré.
 */
export const VERRE = "#3f86ff";

/**
 * Le S du logo du haut vers le pied, mesuré sur `public/logo-sitekept-rond.webp`
 * le long du trait. `at` : position sur le fil, de 0 (pointe du haut) à 1.
 */
export const LOGO_STOPS = [
  { at: 0, color: "#2f32ff" },
  { at: 0.14, color: "#1a42ff" },
  { at: 0.24, color: "#0258ff" },
  { at: 0.34, color: "#016dff" },
  { at: 0.43, color: "#0157ff" },
  { at: 0.5, color: "#0645ff" },
  { at: 0.57, color: "#2e24ff" },
  { at: 0.65, color: "#371dff" },
  { at: 0.74, color: "#142be0" },
  { at: 0.84, color: "#0a30b0" },
  { at: 1, color: "#003295" },
] as const;

const stops = LOGO_STOPS.map((stop) => ({
  at: stop.at,
  color: new Color(stop.color),
}));

const CHANNELS = ["r", "g", "b"] as const;

// Pente du dégradé à chaque palier, par canal : sans elle, chaque palier ferait
// une petite cassure visible. Bornée (Steffen) pour ne jamais dépasser les
// couleurs du logo.
const slopes = stops.map((stop, i) => {
  const rise = (from: number, channel: "r" | "g" | "b") =>
    (stops[from + 1].color[channel] - stops[from].color[channel]) /
    (stops[from + 1].at - stops[from].at);
  const slope = new Color();
  for (const channel of CHANNELS) {
    const left = rise(Math.max(i - 1, 0), channel);
    const right = rise(Math.min(i, stops.length - 2), channel);
    const before = stop.at - stops[Math.max(i - 1, 0)].at;
    const after = stops[Math.min(i + 1, stops.length - 1)].at - stop.at;
    const mean = (left * after + right * before) / (before + after);
    slope[channel] =
      left * right <= 0
        ? 0
        : Math.sign(left) *
          Math.min(2 * Math.abs(left), 2 * Math.abs(right), Math.abs(mean));
  }
  return slope;
});

/** Écrit dans `target` la couleur (linéaire) du logo à la position `u`. */
export function logoColorAt(u: number, target: Color): Color {
  for (let i = 1; i < stops.length; i++) {
    const before = stops[i - 1];
    const after = stops[i];
    if (u <= after.at) {
      const width = after.at - before.at;
      const t = (u - before.at) / width;
      const s = 1 - t;
      for (const channel of CHANNELS)
        target[channel] =
          s * s * (1 + 2 * t) * before.color[channel] +
          t * t * (3 - 2 * t) * after.color[channel] +
          s * t * width * (s * slopes[i - 1][channel] - t * slopes[i][channel]);
      return target;
    }
  }
  return target.copy(stops[stops.length - 1].color);
}
