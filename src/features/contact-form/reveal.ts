/**
 * Amène un élément à l'écran puis lui donne le focus. Le focus seul ne suffit
 * pas : sous l'en-tête fixe du site, ou quand le formulaire vient d'être
 * remplacé par un bloc plus court, l'élément resterait caché ou coupé.
 * `start` : en haut, sous l'en-tête (l'élément porte `scroll-mt-32`).
 */
export function reveal(element: HTMLElement | null, block: "start" | "center" = "center") {
  if (!element) return;
  element.focus({ preventScroll: true });
  element.scrollIntoView({ block });
}
