import type { HomeDom } from "./dom";
import type { Box, Layout } from "./types";

/** Marge autour des objets, en part de la largeur de l'écran. */
const SIDE = 0.03;
/** Air entre un objet et le texte, et entre la navigation et un objet. */
const AIR = 14;

/**
 * Position dans un ancêtre, sans tenir compte des `transform` : les textes
 * glissent pendant la lecture, leur place ne change pas.
 */
function topWithin(element: HTMLElement, ancestor: HTMLElement): number {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node && node !== ancestor) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

/** Cadre d'un dessin, par rapport à un ancêtre immobile à l'écran. */
function boxWithin(element: Element, ancestor: HTMLElement): Box {
  const inner = element.getBoundingClientRect();
  const outer = ancestor.getBoundingClientRect();
  return {
    x: inner.left - outer.left,
    y: inner.top - outer.top,
    width: inner.width,
    height: inner.height,
  };
}

/** Bas de la barre de navigation, qui reste fixe en haut de l'écran. */
function headerBottom(): number {
  const bar = document.querySelector<HTMLElement>("header.fixed > div");
  // Menu mobile ouvert : seule compte la hauteur de la barre repliée.
  return bar ? bar.offsetTop + Math.min(bar.offsetHeight, 72) : 0;
}

/** Mesure la page une fois pour toutes ; à refaire si sa taille change. */
export function measureLayout(dom: HomeDom): Layout {
  const { stage } = dom;
  const width = dom.host.clientWidth;
  const height = dom.host.clientHeight;
  const screen = stage.clientHeight;
  const top = headerBottom() + AIR;
  const scroll = window.scrollY;
  const pageTop = (element: HTMLElement) =>
    element.getBoundingClientRect().top + scroll;

  const zone = (bottom: number): Box => ({
    x: width * SIDE,
    y: top,
    width: width * (1 - 2 * SIDE),
    height: Math.max(bottom - top, 80),
  });
  const above = (panel: HTMLElement) => {
    const caption = panel.firstElementChild as HTMLElement;
    return zone(topWithin(caption, stage) - AIR);
  };

  const storyTop = pageTop(dom.story);
  const workBottom = pageTop(dom.work) + dom.work.offsetHeight;
  const workInner = dom.work.lastElementChild as HTMLElement;
  const methodInner = dom.method.lastElementChild as HTMLElement;
  const gapTop = pageTop(workInner) + workInner.offsetHeight;
  const gapBottom = workBottom + topWithin(methodInner, dom.method);

  return {
    orientation: width / screen > 0.95 ? "landscape" : "portrait",
    width,
    height,
    headline: {
      top: topWithin(dom.headline, stage),
      hiddenBy: top - AIR - 24,
    },
    zones: {
      letter: boxWithin(dom.letter, stage),
      full: zone(screen - AIR),
      sphere: above(dom.panels.sphere),
      shop: above(dom.panels.shop),
      crm: above(dom.panels.crm),
      ads: above(dom.panels.ads),
      // La sphère finit là, pendant que la section suivante monte.
      end:
        width / screen > 0.95
          ? { x: width * 0.6, y: top, width: width * 0.24, height: screen * 0.4 - top }
          : { x: 0, y: top, width, height: screen * 0.42 - top },
    },
    page: {
      storyEnd: storyTop + dom.story.offsetHeight - screen,
      gap: (gapTop + gapBottom) / 2,
      gapHeight: gapBottom - gapTop,
      gutter: (width - methodInner.offsetWidth) / 2,
      textEnd: pageTop(methodInner) + methodInner.offsetHeight,
      finaleTop: pageTop(dom.finale),
      finaleHold: dom.finale.offsetHeight - dom.finaleStage.offsetHeight,
      finaleLetter: boxWithin(dom.finaleLetter, dom.finaleStage),
    },
  };
}
