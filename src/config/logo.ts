/**
 * Le S du logo, redessiné en un seul tracé à plat. Sert au fond des pages et à
 * l'image de partage ; la scène 3D partira du même tracé.
 */
export const LOGO_S = {
  viewBox: "0 0 413 482",
  path: "M160 21H403L380 78C367 108 352 128 322 128H158C146 128 144 142 155 149L292 225C345 255 366 290 366 336C366 405 310 461 240 461H10L33 405C46 375 62 360 92 360H232C248 360 254 344 240 333L100 257C60 235 37 195 37 150C37 78 90 21 160 21Z",
  /** Dégradé du petit S de l'en-tête : bleu, violet, bleu profond. */
  gradient: ["#1f50f4", "#7336f5", "#130a52"],
} as const;
