/**
 * Le trajet de la bulle : une fonction du défilement, rien d'autre. Le même
 * endroit de la page donne la même place à l'écran.
 */

/** Écrans à faire défiler pour passer d'un côté à l'autre. */
const STRIDE = 1.25;

/** Plus grand : elle s'attarde sur les côtés et traverse plus vite. */
const LINGER = 1.7;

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

/** Ressort amorti : la vitesse à laquelle elle rejoint sa place, en secondes. */
const FOLLOW = 0.42;

/** Avance d'un pas vers `goal`, sans à-coup et sans le dépasser. */
export function follow(at: number, speed: number, goal: number, step: number) {
  const pull = 2 / FOLLOW;
  const gap = at - goal;
  const push = (speed + pull * gap) * step;
  const fade = Math.exp(-pull * step);
  return { at: goal + (gap + push) * fade, speed: (speed - pull * push) * fade };
}

/** `from` : défilement où le trajet commence. `end` : bas de la page. */
export function placeAt(scroll: number, from: number, end: number, room: Room) {
  const { width, height } = room;
  const walked = Math.max(scroll - from, 0) / (height * STRIDE);
  // De 1, à droite, à -1, à gauche.
  const side = Math.tanh(LINGER * Math.cos(Math.PI * walked)) / Math.tanh(LINGER);
  const reach = width / 2 - restAt(room);
  const read = Math.min(Math.max((scroll - from) / Math.max(end - from, 1), 0), 1);
  return {
    x: width / 2 + reach * side,
    y: height * (HEIGHT[0] + (HEIGHT[1] - HEIGHT[0]) * read),
  };
}
