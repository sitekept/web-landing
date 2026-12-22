import type { StoryPanelId } from "@/content/accueil";

/** Les éléments de la page que la scène lit ou anime. */
export interface HomeDom {
  story: HTMLElement;
  stage: HTMLElement;
  headline: HTMLElement;
  letter: SVGElement;
  arrow: HTMLAnchorElement;
  panels: Record<StoryPanelId, HTMLElement>;
  finale: HTMLElement;
  finaleStage: HTMLElement;
  finaleTitle: HTMLElement;
  finaleLetter: SVGElement;
  /** Conteneur fixe du canvas, derrière le texte. */
  host: HTMLElement;
}

function find<T extends Element>(selector: string, root: ParentNode = document) {
  const element = root.querySelector<T>(selector);
  if (!element) throw new Error(`Accueil : « ${selector} » introuvable`);
  return element;
}

export function readHomeDom(host: HTMLElement): HomeDom {
  const story = find<HTMLElement>("[data-story]");
  const finale = find<HTMLElement>("[data-finale]");
  const panel = (id: StoryPanelId) =>
    find<HTMLElement>(`[data-story-panel="${id}"]`, story);
  return {
    host,
    story,
    stage: find("[data-story-stage]", story),
    headline: find("[data-story-headline]", story),
    letter: find("[data-scene-letter] svg", story),
    arrow: find("[data-story-arrow]", story),
    panels: {
      sphere: panel("sphere"),
      shop: panel("shop"),
      crm: panel("crm"),
      ads: panel("ads"),
    },
    finale,
    finaleStage: find("[data-finale-stage]", finale),
    finaleTitle: find("h2", finale),
    finaleLetter: find("[data-scene-letter] svg", finale),
  };
}
