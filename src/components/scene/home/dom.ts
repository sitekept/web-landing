import type { StoryPanelId } from "@/content/accueil";

/** Les éléments de la page que la scène lit ou anime. */
export interface HomeDom {
  story: HTMLElement;
  stage: HTMLElement;
  headline: HTMLElement;
  letter: SVGElement;
  arrow: HTMLAnchorElement;
  panels: Record<StoryPanelId, HTMLElement>;
  work: HTMLElement;
  method: HTMLElement;
  finale: HTMLElement;
  finaleStage: HTMLElement;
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
  const section = (id: string) =>
    find<HTMLElement>(`[data-scene-anchor="${id}"]`).parentElement!;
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
    work: section("realisations"),
    method: section("methode"),
    finale,
    finaleStage: find("[data-finale-stage]", finale),
    finaleLetter: find("[data-scene-letter] svg", finale),
  };
}
