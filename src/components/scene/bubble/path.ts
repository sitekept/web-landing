/**
 * Le trajet de la bulle : une fonction du défilement, rien d'autre. Le même
 * endroit de la page donne la même place à l'écran.
 */

/** Écrans à faire défiler pour passer d'un côté à l'autre. */
const STRIDE = 1.5;

/** Part de ce chemin passée dans la marge, avant de traverser. */
const STAY = 0.6;

/** Hauteur de la bulle, en part de l'écran, du début à la fin de la page. */
const HEIGHT = [0.36, 0.62] as const;

export interface Room {
  width: number;
  height: number;
  /** Diamètre de la bulle. */
  size: number;
  /** Largeur de la marge libre entre le bord de l'écran et les textes. */
  gutter: number;
}

/** Diamètre : 120 à 160 px sur ordinateur, 56 à 72 px sur téléphone. */
export function sizeFor(width: number): number {
  const [low, high] = width < 768 ? [56, 72] : [120, 160];
  const share = width < 768 ? 0.165 : 0.0855;
  return Math.round(Math.min(Math.max(width * share, low), high) / 2) * 2;
}

/**
 * Du bord de l'écran au centre de la bulle, quand elle est de côté : au milieu
 * de la marge si elle y tient ; sinon, elle dépasse un peu de l'écran.
 */
export function restAt({ size, gutter }: Pick<Room, "size" | "gutter">): number {
  const radius = size / 2;
  return Math.max(Math.min(gutter / 2, gutter - radius - 8), radius * 0.2);
}

/** Ressort amorti : le temps qu'elle met à rejoindre le défilement, en secondes. */
const FOLLOW = 0.42;

/** Retard au plus, en pixels défilés. Les textes sont relevés avec cette marge. */
export const LAG = 100;

/** Avance d'un pas vers `goal`, sans à-coup, sans le dépasser ni s'en éloigner. */
export function follow(at: number, speed: number, goal: number, step: number) {
  const pull = 2 / FOLLOW;
  const gap = at - goal;
  const push = (speed + pull * gap) * step;
  const fade = Math.exp(-pull * step);
  const next = goal + (gap + push) * fade;
  const held = Math.min(Math.max(next, goal - LAG), goal + LAG);
  return {
    at: held,
    speed: held === next ? (speed - pull * push) * fade : (held - at) / step,
  };
}

/** `from` : défilement où le trajet commence. `end` : bas de la page. */
export function placeAt(scroll: number, from: number, end: number, room: Room) {
  const { width, height } = room;
  const walked = Math.max(scroll - from, 0) / (height * STRIDE);
  const turn = Math.floor(walked);
  const cross = Math.max((walked - turn - STAY) / (1 - STAY), 0);
  // De 1, à droite, à -1, à gauche.
  const side = (turn % 2 ? -1 : 1) * (1 - 2 * cross * cross * (3 - 2 * cross));
  const reach = width / 2 - restAt(room);
  const read = Math.min(Math.max((scroll - from) / Math.max(end - from, 1), 0), 1);
  return {
    x: width / 2 + reach * side,
    y: height * (HEIGHT[0] + (HEIGHT[1] - HEIGHT[0]) * read),
  };
}
