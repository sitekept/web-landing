/**
 * Progression du défilement, globale et par section.
 *
 * Un seul écouteur `scroll` passif, branché uniquement tant que quelqu'un
 * écoute : sans scène 3D, ce fichier ne coûte rien à la page. Les mesures sont
 * regroupées dans un `requestAnimationFrame`, donc au plus une par image.
 *
 * Les sections sont repérées par leur ancre (`<SceneAnchor>`), posée au début
 * de chaque section par `<Section>`.
 */
export interface SectionProgress {
  id: string;
  /** 0 quand le haut de la section entre par le bas de l'écran, 1 quand son bas sort par le haut. */
  progress: number;
  /** 0 quand le haut de la section touche le haut de l'écran, 1 quand son bas l'atteint. */
  pinned: number;
  /** Distance entre le haut de l'écran et l'ancre, en pixels. */
  top: number;
  height: number;
}

export interface ScrollSnapshot {
  /** 0 en haut de la page, 1 tout en bas. */
  global: number;
  viewportHeight: number;
  sections: Readonly<Record<string, SectionProgress>>;
  /** Section qui occupe le milieu de l'écran. */
  active: string | null;
}

export const EMPTY_SNAPSHOT: ScrollSnapshot = {
  global: 0,
  viewportHeight: 0,
  sections: {},
  active: null,
};

const ANCHOR_SELECTOR = "[data-scene-anchor]";

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

let snapshot: ScrollSnapshot = EMPTY_SNAPSHOT;
let frame = 0;
let resizeObserver: ResizeObserver | undefined;
const listeners = new Set<() => void>();

function measure(): ScrollSnapshot {
  const viewportHeight = window.innerHeight;
  const maxScroll = document.documentElement.scrollHeight - viewportHeight;
  const sections: Record<string, SectionProgress> = {};
  let active: string | null = null;

  for (const anchor of document.querySelectorAll<HTMLElement>(ANCHOR_SELECTOR)) {
    const id = anchor.dataset.sceneAnchor;
    const section = anchor.parentElement;
    if (!id || !section) continue;

    const { top, height } = section.getBoundingClientRect();
    sections[id] = {
      id,
      top,
      height,
      progress: clamp01((viewportHeight - top) / (viewportHeight + height)),
      pinned: clamp01(height > 0 ? -top / height : 0),
    };

    const middle = viewportHeight / 2;
    if (top <= middle && top + height > middle) active = id;
  }

  return {
    global: maxScroll > 0 ? clamp01(window.scrollY / maxScroll) : 0,
    viewportHeight,
    sections,
    active,
  };
}

function update() {
  frame = 0;
  snapshot = measure();
  listeners.forEach((listener) => listener());
}

/** Demande une nouvelle mesure, par exemple après un changement de page. */
export function requestScrollMeasure() {
  if (listeners.size > 0 && frame === 0) frame = requestAnimationFrame(update);
}

export function subscribeToScroll(listener: () => void) {
  listeners.add(listener);

  if (listeners.size === 1) {
    window.addEventListener("scroll", requestScrollMeasure, { passive: true });
    window.addEventListener("resize", requestScrollMeasure);
    // Images chargées, police appliquée, menu ouvert : la hauteur change.
    resizeObserver = new ResizeObserver(requestScrollMeasure);
    resizeObserver.observe(document.body);
  }
  requestScrollMeasure();

  return () => {
    listeners.delete(listener);
    if (listeners.size > 0) return;

    window.removeEventListener("scroll", requestScrollMeasure);
    window.removeEventListener("resize", requestScrollMeasure);
    resizeObserver?.disconnect();
    cancelAnimationFrame(frame);
    frame = 0;
    snapshot = EMPTY_SNAPSHOT;
  };
}

/**
 * Dernière mesure, sans rendu React. À lire dans `useFrame` de React Three
 * Fiber : la scène suit le défilement sans re-rendre un composant par image.
 * Suppose qu'un composant est abonné (`useScrollProgress` ou
 * `subscribeToScroll`).
 */
export function getScrollSnapshot(): ScrollSnapshot {
  return snapshot;
}
