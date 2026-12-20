"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import type { ServiceBannerKind } from "@/content/services";

/**
 * Interrupteur de la bannière 3D, sur le modèle de
 * `src/components/scene/scene-slot.tsx` :
 *  - `NEXT_PUBLIC_SCENE` absent : rien n'est chargé, le dessin fixe reste ;
 *  - `NEXT_PUBLIC_SCENE=on` : `service-banner-3d.tsx` est chargé, après la
 *    page, quand le navigateur est au repos.
 *
 * Jamais chargée pour qui demande moins d'animations ou économise ses données.
 * `ssr: false` : la scène n'est ni dans le HTML ni dans le premier chargement.
 * Elle arrive après le texte et ne bloque pas l'affichage.
 */
const ENABLED = process.env.NEXT_PUBLIC_SCENE === "on";

const ServiceBanner3d = dynamic(() => import("./service-banner-3d"), {
  ssr: false,
});

/** Largeur sous laquelle la scène reçoit `lite` (version légère pour mobile). */
const LITE_QUERY = "(max-width: 47.99rem)";

function prefersLightPage() {
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection;

  return (
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    connection?.saveData === true
  );
}

export function ServiceBanner3dSlot({ kind }: { kind: ServiceBannerKind }) {
  const [mode, setMode] = useState<"off" | "full" | "lite">("off");

  useEffect(() => {
    if (!ENABLED || prefersLightPage()) return;

    let idle = 0;
    let timer = 0;
    const show = () =>
      setMode(window.matchMedia(LITE_QUERY).matches ? "lite" : "full");
    const start = () => {
      // Safari n'a pas requestIdleCallback.
      if ("requestIdleCallback" in window) {
        idle = window.requestIdleCallback(show, { timeout: 2000 });
      } else {
        timer = setTimeout(show, 300) as unknown as number;
      }
    };

    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    return () => {
      window.removeEventListener("load", start);
      if (idle) window.cancelIdleCallback(idle);
      clearTimeout(timer);
    };
  }, []);

  if (mode === "off") return null;
  return <ServiceBanner3d kind={kind} lite={mode === "lite"} />;
}
