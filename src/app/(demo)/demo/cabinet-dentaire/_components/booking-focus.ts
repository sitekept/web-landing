import type { BookingOrigin } from "./booking-button";

const isReachable = (element: HTMLElement) => {
  if (element.closest("[inert]") || !element.getClientRects().length)
    return false;
  if (getComputedStyle(element).visibility !== "visible") return false;
  const { top, bottom } = element.getBoundingClientRect();
  return bottom > 0 && top < window.innerHeight;
};

/**
 * Où rendre le focus : le bouton d'origine, sinon un autre bouton de
 * rendez-vous à l'écran, sinon la section en cours de lecture (l'écran a pu
 * tourner entre-temps, et le bouton disparaître).
 */
function returnTarget(origin: BookingOrigin) {
  const buttons = Array.from(
    document.querySelectorAll<HTMLElement>("[data-booking]")
  );
  const button =
    buttons.find(
      (item) => item.dataset.booking === origin && isReachable(item)
    ) ?? buttons.find(isReachable);
  if (button) return button;

  const middle = window.innerHeight / 2;
  const section = Array.from(
    document.querySelectorAll<HTMLElement>("[data-scene]")
  ).find((item) => {
    const { top, bottom } = item.getBoundingClientRect();
    return top <= middle && bottom > middle;
  });
  if (!section) return null;
  section.tabIndex = -1;
  section.style.outline = "none";
  section.style.boxShadow = "none";
  section.addEventListener(
    "blur",
    () => {
      section.removeAttribute("tabindex");
      section.style.outline = "";
      section.style.boxShadow = "";
    },
    { once: true }
  );
  return section;
}

/**
 * Ferme la fenêtre et rend le focus sans que la page bouge : ni le navigateur
 * ni la page (qui fait défiler jusqu'au bouton de fin quand il reçoit le focus)
 * ne doivent changer la position de lecture.
 */
export function closeAndRestoreFocus(
  dialog: HTMLDialogElement,
  origin: BookingOrigin
) {
  const silence = (event: Event) => event.stopPropagation();
  document.addEventListener("focusin", silence, true);
  if (dialog.open) dialog.close();
  returnTarget(origin)?.focus({ preventScroll: true });
  document.removeEventListener("focusin", silence, true);
}
