"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

/**
 * Interrupteur de la scène (`NEXT_PUBLIC_SCENE`) :
 *  - absent : rien n'est chargé, seul le fond 2D s'affiche ;
 *  - `on`    : la scène est chargée, après la page ;
 *  - `debug` : affiche la progression du défilement, section par section.
 */
const MODE = process.env.NEXT_PUBLIC_SCENE;

const Scene = dynamic(() => import("./scene"), { ssr: false });
const ScrollDebug = dynamic(() => import("./scroll-debug"), { ssr: false });

/** Vrai une fois la page chargée et le navigateur au repos. */
function useIdleAfterLoad(enabled: boolean) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!enabled) return;

    let idle = 0;
    let timer = 0;
    const start = () => {
      // Safari n'a pas requestIdleCallback.
      if ("requestIdleCallback" in window) {
        idle = window.requestIdleCallback(() => setReady(true), { timeout: 2000 });
      } else {
        timer = setTimeout(() => setReady(true), 300) as unknown as number;
      }
    };

    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    return () => {
      window.removeEventListener("load", start);
      if (idle) window.cancelIdleCallback(idle);
      clearTimeout(timer);
    };
  }, [enabled]);

  return ready;
}

/** Pas de scène pour qui demande moins d'animations ou économise ses données. */
function prefersLightPage() {
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection;

  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    connection?.saveData === true
  );
}

export function SceneSlot() {
  const ready = useIdleAfterLoad(MODE === "on" || MODE === "debug");

  if (!ready) return null;
  if (MODE === "debug") return <ScrollDebug />;
  return prefersLightPage() ? null : <Scene />;
}
