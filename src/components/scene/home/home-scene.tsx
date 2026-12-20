"use client";

import { useEffect, useRef } from "react";
import type { SiteLocale } from "@/i18n/locale";

/**
 * Fond de l'accueil et place du canvas 3D. Fixe, derrière le texte, ignoré par
 * les lecteurs d'écran et par la souris. Tout le code de la scène est chargé
 * après la page, et démonté quand on quitte l'accueil.
 */
export function HomeScene({
  locale,
  enabled,
}: {
  locale: SiteLocale;
  enabled: boolean;
}) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let controller = new AbortController();

    const start = () => {
      controller.abort();
      controller = new AbortController();
      const { signal } = controller;
      if (!motion.matches || !host.current) return;
      import("./boot")
        .then(({ bootHome }) =>
          signal.aborted || !host.current
            ? undefined
            : bootHome(host.current, locale, signal)
        )
        .catch((error: unknown) => {
          if (signal.aborted) return;
          console.error(error);
          // Le code n'est pas arrivé : la page reste lisible, sans la scène.
          const story = document.querySelector<HTMLElement>("[data-story]");
          const finale = document.querySelector<HTMLElement>("[data-finale]");
          if (story) story.dataset.story = "static";
          if (finale) finale.dataset.finale = "static";
        });
    };

    start();
    motion.addEventListener("change", start);
    return () => {
      motion.removeEventListener("change", start);
      controller.abort();
    };
  }, [enabled, locale]);

  return <div ref={host} aria-hidden="true" className="home-backdrop" />;
}
