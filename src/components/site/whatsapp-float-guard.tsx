"use client";

import { useEffect } from "react";

/** Largeur à partir de laquelle le bouton flottant n'existe plus (`md`). */
const DESKTOP = "(min-width: 48rem)";
/** Marge gardée autour du bouton flottant, en pixels. */
const MARGIN = 8;
/**
 * Ce que le bouton flottant ne doit jamais recouvrir : actions, liens (lignes
 * de liens comprises), questions de FAQ (`summary` et leur chevron), titres,
 * prix (`data-price`) et champs.
 */
const WATCHED = [
  "main .btn",
  "main a",
  "main summary",
  "main h2",
  "main h3",
  "main [data-price]",
  'main input:not([type="hidden"])',
  "main textarea",
  "main select",
  'main button[type="submit"]',
].join(", ");

/**
 * Efface le bouton WhatsApp flottant tant qu'il passerait sur un bouton
 * d'action, un lien, une question de FAQ, un titre, un prix ou un champ de
 * formulaire de la page (`WATCHED`), pour ne jamais gêner un clic, une saisie
 * ou la lecture d'un prix. Sur la page de réservation et quand une fenêtre
 * de formulaire est ouverte, il est masqué en CSS (`site.css`).
 *
 * Un `IntersectionObserver` dont la zone d'observation est réduite au rectangle
 * du bouton flottant : aucun calcul pendant le défilement. Ne rend rien ; pose
 * seulement `data-covering` sur le lien `[data-whatsapp-float]`. Sans
 * JavaScript, le bouton reste simplement toujours visible.
 */
export function WhatsAppFloatGuard() {
  useEffect(() => {
    const float = document.querySelector<HTMLElement>("[data-whatsapp-float]");
    if (!float || !("IntersectionObserver" in window)) return;

    const desktop = window.matchMedia(DESKTOP);
    const covered = new Set<Element>();
    let observer: IntersectionObserver | null = null;

    const watch = () => {
      observer?.disconnect();
      observer = null;
      covered.clear();
      delete float.dataset.covering;
      if (desktop.matches) return;

      // Place du bouton quand il suit le bas de l'écran, calculée depuis son
      // style (et non sa position du moment : en fin de page il est plus haut).
      const style = getComputedStyle(float);
      const bottom = Number.parseFloat(style.bottom) || 0;
      const right = Number.parseFloat(style.right) || 0;
      const top = Math.max(0, Math.floor(window.innerHeight - float.offsetHeight - bottom - MARGIN));
      const left = Math.max(
        0,
        Math.floor(document.documentElement.clientWidth - float.offsetWidth - right - MARGIN)
      );

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) covered.add(entry.target);
            else covered.delete(entry.target);
          }
          if (covered.size > 0) float.dataset.covering = "";
          else delete float.dataset.covering;
        },
        { rootMargin: `-${top}px 0px 0px -${left}px` }
      );
      for (const target of document.querySelectorAll(WATCHED)) {
        if (!target.classList.contains("sr-only")) observer.observe(target);
      }
    };

    watch();
    window.addEventListener("resize", watch, { passive: true });
    desktop.addEventListener("change", watch);

    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", watch);
      desktop.removeEventListener("change", watch);
    };
  }, []);

  return null;
}
