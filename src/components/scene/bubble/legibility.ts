/**
 * Où sont les textes que la bulle traverserait ? Elle passe sous tout le
 * contenu : une carte pleine la cache, mais un texte posé sur le fond nu la
 * laisserait voir entre ses lettres. Le relevé tient les lignes de ces textes,
 * dans la page : la bulle y lit aussi celles qu'elle n'a pas encore atteintes.
 */

/** Air gardé autour de la bulle, en pixels. */
const AIR = 6;

/** Textes remesurés à chaque image : ils bougent peu, tous y passent vite. */
const BATCH = 30;

/** Ces champs comptent en entier, pas seulement leur texte. */
const FIELDS = "button, input, select, textarea";

interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

interface Entry {
  node: Text | Element;
  /** Collé à l'écran : il ne suit pas toujours la page. */
  pinned: boolean;
  /** Ses lignes, comptées depuis le haut de la page. */
  lines: Box[];
}

/** Ce qu'un élément fait de ses textes. `bare` : sans fond plein sous eux. */
interface Ground {
  bare: boolean;
  pinned: boolean;
}

/** Un point du trajet : à l'écran, et le défilement à ce moment-là. */
export interface Step {
  x: number;
  y: number;
  scroll: number;
}

/** `root` : la page, sous laquelle passe la bulle. */
export function createTextMap(root: Element) {
  let entries: Entry[] = [];
  let next = 0;

  function measure(entry: Entry) {
    const { node } = entry;
    const element = node instanceof Element ? node : node.parentElement;
    entry.lines = [];
    if (!element?.isConnected) return;
    const shown = element.checkVisibility?.({ opacityProperty: true, visibilityProperty: true });
    if (shown === false) return;
    let boxes: Iterable<DOMRect> = [];
    if (node instanceof Element) boxes = [node.getBoundingClientRect()];
    else {
      const range = document.createRange();
      range.selectNodeContents(node);
      boxes = range.getClientRects();
    }
    const { scrollY } = window;
    for (const { left, right, top, bottom, width } of boxes)
      if (width > 1) entry.lines.push({ left, right, top: top + scrollY, bottom: bottom + scrollY });
  }

  /** Relève tous les textes à nu de la page. */
  function collect() {
    const grounds = new Map<Element, Ground>([[root, { bare: true, pinned: false }]]);
    const groundOf = (element: Element): Ground => {
      const seen = grounds.get(element);
      if (seen) return seen;
      const { parentElement } = element;
      const under = parentElement ? groundOf(parentElement) : { bare: false, pinned: false };
      const ground = { ...under };
      if (under.bare) {
        const { backgroundColor: color, position, width } = getComputedStyle(element);
        // `rgb(…)`, `oklch(…)` sans barre ni quatrième valeur : une couleur pleine.
        const clear = color.includes("/") || color.startsWith("rgba") || color === "transparent";
        // Texte réservé aux lecteurs d'écran : une boîte d'un pixel.
        ground.bare = clear && !(position === "absolute" && width === "1px");
        ground.pinned ||= position === "sticky" || position === "fixed";
      }
      grounds.set(element, ground);
      return ground;
    };

    entries = [];
    next = 0;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode as Text;
      if (!node.data.trim() || !node.parentElement) continue;
      const { bare, pinned } = groundOf(node.parentElement);
      if (bare) entries.push({ node, pinned, lines: [] });
    }
    for (const node of root.querySelectorAll(FIELDS)) {
      const { bare, pinned } = groundOf(node);
      if (bare) entries.push({ node, pinned, lines: [] });
    }
    entries.forEach(measure);
  }

  /** Remesure les textes collés à l'écran et une part des autres. */
  function refresh() {
    for (const entry of entries) if (entry.pinned) measure(entry);
    for (let i = 0; i < Math.min(BATCH, entries.length); i++) {
      next = (next + 1) % entries.length;
      measure(entries[next]);
    }
  }

  /** Rang du premier point où la bulle touche un texte ; -1 : aucun. */
  function firstContact(steps: Step[], radius: number): number {
    const reach = radius + AIR;
    const { scrollY } = window;
    const tops = steps.map(({ y, scroll }) => y + Math.min(scroll, scrollY));
    const lows = steps.map(({ y, scroll }) => y + Math.max(scroll, scrollY));
    const top = Math.min(...tops) - reach;
    const low = Math.max(...lows) + reach;
    const near: (Box & { pinned: boolean })[] = [];
    for (const { lines, pinned } of entries)
      for (const line of lines)
        if (line.bottom > top && line.top < low) near.push({ ...line, pinned });

    const touches = (x: number, y: number, line: Box) => {
      const dx = x - Math.min(Math.max(x, line.left), line.right);
      const dy = y - Math.min(Math.max(y, line.top), line.bottom);
      return dx * dx + dy * dy < reach * reach;
    };
    return steps.findIndex(({ x, y, scroll }) =>
      near.some(
        (line) => touches(x, y + scroll, line) || (line.pinned && touches(x, y + scrollY, line))
      )
    );
  }

  return { collect, refresh, firstContact };
}
