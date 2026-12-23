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

    // Le héros est passé quand il n'en reste qu'une bande en haut : en remontant,
    // les boutons fixes sont partis avant que le titre suivant ne les croise.
    const heroObserver = new IntersectionObserver(
      ([entry]) =>
        setState((state) => ({ ...state, pastHero: !entry.isIntersecting })),
      { rootMargin: "0px 0px -88% 0px" }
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
