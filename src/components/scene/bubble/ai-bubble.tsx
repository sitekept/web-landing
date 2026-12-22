"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { whenLoaded } from "../support";
import type { Bubble } from "./bubble";

/**
 * Place de la bulle IA, posée une fois pour toutes les pages d'une même coquille.
 * Son code n'arrive qu'une fois la page chargée et calme. Décorative : ignorée
 * par les lecteurs d'écran et par la souris.
 */
export function AiBubble() {
  const host = useRef<HTMLDivElement>(null);
  const bubble = useRef<Bubble | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    const layer = host.current;
    if (!layer) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let controller = new AbortController();

    const stop = () => {
      controller.abort();
      bubble.current?.dispose();
      bubble.current = null;
    };
    const start = async () => {
      stop();
      controller = new AbortController();
      const { signal } = controller;
      await whenLoaded(signal);
      if (signal.aborted) return;
      const { createBubble } = await import("./bubble");
      if (!signal.aborted) bubble.current = createBubble(layer, { still: still.matches });
    };
    // Sans elle, la page est complète.
    const run = () => void start().catch(console.error);

    run();
    still.addEventListener("change", run);
    return () => {
      still.removeEventListener("change", run);
      stop();
    };
  }, []);

  // Changement de page sans rechargement : la même bulle repart du début.
  useEffect(() => bubble.current?.visit(), [pathname]);

  return <div ref={host} aria-hidden="true" className="ai-bubble" />;
}
