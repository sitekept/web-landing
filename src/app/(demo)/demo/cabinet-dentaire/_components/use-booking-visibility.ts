"use client";

import { useEffect, useState } from "react";

/**
 * Où en est le lecteur, pour les boutons fixes : héros passé, bouton de fin à
 * l'écran. Des observateurs, pas d'écoute du défilement.
 */
export function useBookingVisibility() {
  const [state, setState] = useState({ pastHero: false, atEnd: false });

  useEffect(() => {
    const hero = document.querySelector('[data-scene="hero"]');
    const end = document.querySelector("[data-final-mark]");
    if (!hero || !end) return;

    // Le héros est passé un tiers d'écran après sa sortie : en remontant, le
    // bouton du bas est parti avant que l'étage suivant ne se décroche et que
    // son texte ne descende sur lui.
    const heroObserver = new IntersectionObserver(
      ([entry]) =>
        setState((state) => ({ ...state, pastHero: !entry.isIntersecting })),
      { rootMargin: "35% 0px -100% 0px" }
    );
    const endObserver = new IntersectionObserver(([entry]) => {
      setState((state) => ({ ...state, atEnd: entry.isIntersecting }));
      // Le rebond en bas de page découvre le fond du document : vert lui aussi.
      document.documentElement.toggleAttribute(
        "data-page-end",
        entry.isIntersecting
      );
    });
    heroObserver.observe(hero);
    endObserver.observe(end);
    return () => {
      heroObserver.disconnect();
      endObserver.disconnect();
      document.documentElement.removeAttribute("data-page-end");
    };
  }, []);

  return state;
}
