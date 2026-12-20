"use client";

import { useEffect } from "react";

/** Largeur à partir de laquelle le bouton flottant n'existe plus (`md`). */
const DESKTOP = "(min-width: 48rem)";
/** Marge gardée autour du bouton flottant, en pixels. */
const MARGIN = 8;

/**
 * Efface le bouton WhatsApp flottant tant qu'il passerait sur un bouton
 * d'action de la page (`main .btn`), pour ne jamais gêner un clic.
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
      for (const button of document.querySelectorAll("main .btn")) {
        observer.observe(button);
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
