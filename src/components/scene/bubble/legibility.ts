/**
 * La bulle est-elle derrière un texte ? Elle passe sous tout le contenu : une
 * carte ou une image pleine la cache, mais un texte posé sur le fond nu la
 * laisserait voir entre ses lettres. Elle s'efface alors presque entièrement.
 */

/** Écart entre deux points sondés : moins qu'une ligne de texte. */
const STEP = 20;

/** Air gardé autour de la bulle : elle s'efface juste avant de toucher. */
const AIR = 6;

const CONTROLS = "a, button, input, select, textarea, summary, label";

/** Ce qu'un élément pose sur le fond nu : rien, des lignes de texte, ou un bouton. */
type Kind = "nothing" | "text" | "control";

/** Un élément garde son fond et son texte : la réponse est retenue. */
const known = new WeakMap<Element, Kind>();

const textsOf = (element: Element) =>
  [...element.childNodes].filter(
    (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()
  );

function kindOf(element: Element, root: Element): Kind {
  const control = element.closest(CONTROLS) !== null;
  if ((!control && textsOf(element).length === 0) || !isBare(element, root)) return "nothing";
  return control ? "control" : "text";
}

/** Le texte est-il à nu, sans fond plein entre lui et la bulle ? */
function isBare(element: Element, root: Element): boolean {
  for (let node: Element | null = element; node && node !== root; node = node.parentElement) {
    const color = getComputedStyle(node).backgroundColor;
    // `rgb(…)`, `oklch(…)` sans barre ni quatrième valeur : une couleur pleine.
    if (!color.includes("/") && !color.startsWith("rgba") && color !== "transparent") return false;
  }
  return true;
}

/** Le bloc d'un texte est souvent bien plus grand que ses lignes : elles seules comptent. */
function touchesLine(element: Element, x: number, y: number, reach: number): boolean {
  const range = document.createRange();
  return textsOf(element).some((node) => {
    range.selectNodeContents(node);
    return [...range.getClientRects()].some(({ left, right, top, bottom }) => {
      const dx = x - Math.min(Math.max(x, left), right);
      const dy = y - Math.min(Math.max(y, top), bottom);
      return dx * dx + dy * dy < reach * reach;
    });
  });
}

/** `root` : la page, sous laquelle passe la bulle. */
export function isBehindText(x: number, y: number, radius: number, root: Element): boolean {
  const reach = radius + AIR;
  const seen = new Set<Element>();
  // Des cercles, du bord au centre : un texte arrive toujours par le bord.
  for (let away = reach; away > 0; away -= STEP) {
    const count = Math.ceil((2 * Math.PI * away) / STEP);
    for (let i = 0; i < count; i++) {
      const angle = (2 * Math.PI * i) / count;
      const element = document.elementFromPoint(
        x + away * Math.cos(angle),
        y + away * Math.sin(angle)
      );
      if (!element || seen.has(element) || !root.contains(element)) continue;
      seen.add(element);
      const kind = known.get(element) ?? kindOf(element, root);
      known.set(element, kind);
      if (kind === "control" || (kind === "text" && touchesLine(element, x, y, reach))) return true;
    }
  }
  return false;
}
