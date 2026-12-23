/**
 * Où la bulle peut-elle être nette ? Elle passe sous tout le contenu : une carte
 * pleine la cache, mais un texte posé sur le fond nu la laisserait voir entre ses
 * lettres. Tout est calculé d'avance, sur la page entière : l'éclat permis ne
 * dépend que du défilement, jamais de la vitesse.
 */

/** Air gardé autour de la bulle, en pixels ; en hauteur, sa respiration en plus. */
const AIR = 4;
const LIFT = 3;

/** Écart entre deux points relevés le long de la page, en pixels. */
const GRAIN = 10;

/** Elle pâlit et revient sur cette distance, en pixels défilés. */
const SLOPE = 130;

/**
 * Vide le plus court où elle redevient nette, en pixels défilés : les deux
 * pentes, et 0,6 s de défilement ordinaire entre elles.
 */
const SHORTEST = 440;

/** Montée d'un bloc `.reveal` à son entrée (`site.css`), en pixels. */
const RISE = 80;

/** Ces champs comptent en entier, pas seulement leur texte. */
const FIELDS = "button, input, select, textarea";

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** Une ligne de texte. `top` et `bottom` : dans la page, ou dans `pin`. */
export interface Line extends Box {
  /** Bloc collé à l'écran qui la porte : sa place dans la page, selon le défilement. */
  pin?: (scroll: number) => number;
}

/** Ce qu'un élément fait de ses textes. `bare` : sans fond plein sous eux. */
interface Ground {
  bare: boolean;
  pinned?: Element;
  /** Bloc `.reveal` qui les porte. */
  rising?: Element;
}

/** Suit un bloc `sticky` ou `fixed` : collé à l'écran, sans sortir de son parent. */
function pinOf(element: Element): NonNullable<Line["pin"]> {
  const { position, top } = getComputedStyle(element);
  const box = element.getBoundingClientRect();
  if (position === "fixed") return (scroll) => scroll + box.top;
  const around = (element.parentElement ?? element).getBoundingClientRect();
  const high = window.scrollY + around.top;
  const low = Math.max(window.scrollY + around.bottom - box.height, high);
  const offset = parseFloat(top) || 0;
  return (scroll) => Math.min(Math.max(scroll + offset, high), low);
}

/** Rend la place d'une ligne une fois son bloc `.reveal` posé, la montée comprise. */
function settle(block: Element): (box: Box) => Box {
  const { transform } = getComputedStyle(block);
  const { a: scale, e: x, f: y } = new DOMMatrix(transform === "none" ? "" : transform);
  const { left, top, width, height } = block.getBoundingClientRect();
  const across = (at: number) => (at - left - width / 2) / scale + left + width / 2 - x;
  const down = (at: number) => (at - top - height / 2) / scale + top + height / 2 - y;
  return (box) => ({
    left: across(box.left),
    right: across(box.right),
    top: down(box.top),
    bottom: down(box.bottom) + RISE,
  });
}

/** Relève les lignes de texte posées sur le fond nu. `root` : la page. */
export function readLines(root: Element): Line[] {
  const grounds = new Map<Element, Ground>([[root, { bare: true }]]);
  const groundOf = (element: Element): Ground => {
    const seen = grounds.get(element);
    if (seen) return seen;
    const { parentElement } = element;
    const ground = { ...(parentElement ? groundOf(parentElement) : { bare: false }) };
    if (ground.bare) {
      const { backgroundColor: color, position, width } = getComputedStyle(element);
      // `rgb(…)`, `oklch(…)` sans barre ni quatrième valeur : une couleur pleine.
      const clear = color.includes("/") || color.startsWith("rgba") || color === "transparent";
      // Texte réservé aux lecteurs d'écran : une boîte d'un pixel.
      ground.bare = clear && !(position === "absolute" && width === "1px");
      if (position === "sticky" || position === "fixed") ground.pinned ??= element;
      if (element.matches(".reveal")) ground.rising ??= element;
    }
    grounds.set(element, ground);
    return ground;
  };

  const lines: Line[] = [];
  const pins = new Map<Element, NonNullable<Line["pin"]>>();
  const settled = new Map<Element, (box: Box) => Box>();
  const add = (element: Element, boxes: () => Iterable<DOMRect>) => {
    const { bare, pinned, rising } = groundOf(element);
    if (!bare) return;
    if (element.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) === false)
      return;
    const pin = pinned && (pins.get(pinned) ?? pinOf(pinned));
    if (pinned && pin) pins.set(pinned, pin);
    const base = pinned ? -pinned.getBoundingClientRect().top : window.scrollY;
    const place = rising && (settled.get(rising) ?? settle(rising));
    if (rising && place) settled.set(rising, place);
    for (const box of boxes()) {
      if (box.width <= 1) continue;
      const { left, right, top, bottom } = place ? place(box) : box;
      lines.push({ left, right, top: top + base, bottom: bottom + base, pin });
    }
  };

  const range = document.createRange();
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const node = walker.currentNode as Text;
    if (!node.data.trim() || !node.parentElement) continue;
    add(node.parentElement, () => {
      range.selectNodeContents(node);
      return range.getClientRects();
    });
  }
  for (const field of root.querySelectorAll(FIELDS))
    add(field, () => [field.getBoundingClientRect()]);
  return lines;
}

interface Trip {
  lines: Line[];
  /** Place de la bulle à l'écran, à ce défilement. */
  place: (scroll: number) => { x: number; y: number };
  from: number;
  end: number;
  radius: number;
  /** Retard possible de la bulle sur le défilement, en pixels. */
  lag: number;
  /** Écran final de l'accueil : même un vide court compte. */
  brief: boolean;
}

/**
 * Parcourt le trajet et rend, pour chaque défilement, la part d'éclat permise :
 * 0 derrière un texte, 1 dans un vide.
 */
export function traceClearings(trip: Trip): (scroll: number) => number {
  const { lines, place, end, radius, lag, brief } = trip;
  const from = Math.max(trip.from, 0);
  const count = Math.max(Math.ceil((end - from) / GRAIN), 0) + 1;
  const reach = radius + AIR;
  const late = Math.ceil(lag / GRAIN);
  const places = Array.from({ length: count }, (_, i) => place(from + i * GRAIN));
  const pinned = lines.filter(({ pin }) => pin);
  const loose = lines.filter(({ pin }) => !pin).sort((a, b) => a.top - b.top);
  const tallest = loose.reduce((most, { top, bottom }) => Math.max(most, bottom - top), 0);

  /** La bulle touche-t-elle un texte, où que son retard la mette ? */
  let first = 0;
  const blocked = places.map((_, i) => {
    const scroll = from + i * GRAIN;
    const around = places.slice(Math.max(i - late, 0), i + late + 1);
    const high = scroll + Math.min(...around.map(({ y }) => y)) - reach - LIFT;
    const low = scroll + Math.max(...around.map(({ y }) => y)) + reach + LIFT;
    const touched = ({ left, right }: Line, top: number, bottom: number) =>
      bottom > high &&
      top < low &&
      around.some(({ x, y }) => {
        const dx = x - Math.min(Math.max(x, left), right);
        const dy = y + scroll - Math.min(Math.max(y + scroll, top - LIFT), bottom + LIFT);
        return dx * dx + dy * dy < reach * reach;
      });
    while (first < loose.length && loose[first].top + tallest < high) first++;
    for (let n = first; n < loose.length && loose[n].top < low; n++)
      if (touched(loose[n], loose[n].top, loose[n].bottom)) return true;
    return pinned.some((line) => {
      const base = line.pin!(scroll);
      return touched(line, base + line.top, base + line.bottom);
    });
  });

  // Un vide trop court ne fait qu'un éclair : la bulle y reste pâle.
  if (!brief)
    for (let i = 0; i < count; i++) {
      if (blocked[i]) continue;
      let last = i;
      while (last + 1 < count && !blocked[last + 1]) last++;
      if ((last - i) * GRAIN < SHORTEST) blocked.fill(true, i, last + 1);
      i = last;
    }

  // Distance au texte le plus proche, avant ou après, en pixels défilés.
  const away = blocked.map((yes) => (yes ? 0 : Infinity));
  for (let i = 1; i < count; i++) away[i] = Math.min(away[i], away[i - 1] + GRAIN);
  for (let i = count - 2; i >= 0; i--) away[i] = Math.min(away[i], away[i + 1] + GRAIN);
  const shares = away.map((distance) => {
    const near = Math.min(distance / SLOPE, 1);
    return near * near * (3 - 2 * near);
  });

  return (scroll) => {
    const at = Math.min(Math.max((scroll - from) / GRAIN, 0), count - 1);
    const before = Math.floor(at);
    const after = Math.min(before + 1, count - 1);
    return shares[before] + (shares[after] - shares[before]) * (at - before);
  };
}
