"use client";

import { useEffect, useRef } from "react";
import type { Banner } from "@/components/scene/banner/engine";
import { hasWebGl, pickQuality, savesData } from "@/components/scene/support";
import type { ServiceBannerKind } from "@/content/services";
import type { SiteLocale } from "@/i18n/locale";

declare global {
  interface Window {
    /** Outil de contrôle : en développement, ou avec `?scene-debug`. */
    __banner?: Banner;
  }
}

/** `NEXT_PUBLIC_SCENE=off` coupe la scène 3D : l'image fixe reste. */
const ENABLED = process.env.NEXT_PUBLIC_SCENE !== "off";

/** Attend que la page soit chargée, puis que le navigateur soit au repos. */
function whenLoaded(signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const rest = () => {
      if ("requestIdleCallback" in window)
        requestIdleCallback(() => resolve(), { timeout: 1500 });
      // Safari n'a pas `requestIdleCallback`.
      else setTimeout(resolve, 200);
    };
    if (document.readyState === "complete") rest();
    else window.addEventListener("load", rest, { once: true, signal });
  });
}

/**
 * La place du canvas 3D : tout le haut de la page, derrière le texte. Le code de
 * la scène n'arrive qu'une fois la page chargée et calme. Mouvement réduit,
 * économie de données, pas de WebGL : rien n'est chargé, l'image fixe reste.
 */
export function BannerScene({ kind, locale }: { kind: ServiceBannerKind; locale: SiteLocale }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = host.current;
    const box = layer?.parentElement?.querySelector<HTMLElement>("[data-service-banner]");
    if (!ENABLED || !layer || !box) return;
    const motion = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let banner: Banner | undefined;
    let controller = new AbortController();

    const stop = () => {
      controller.abort();
      if (banner && window.__banner === banner) delete window.__banner;
      banner?.dispose();
      banner = undefined;
      delete box.dataset.scene;
      delete layer.dataset.scene;
    };
    const fall = (error?: unknown) => {
      if (error) console.error(error);
      stop();
    };

    const start = async () => {
      stop();
      if (!motion.matches || savesData()) return;
      controller = new AbortController();
      const { signal } = controller;
      await whenLoaded(signal);
      if (signal.aborted || !hasWebGl()) return;
      const { createBanner } = await import("@/components/scene/banner/engine");
      if (signal.aborted) return;
      banner = createBanner({
        kind,
        locale,
        quality: pickQuality(),
        host: layer,
        box,
        signal,
        onShown: () => {
          box.dataset.scene = "on";
          layer.dataset.scene = "on";
        },
        onLost: fall,
      });
      if (
        process.env.NODE_ENV === "development" ||
        new URLSearchParams(window.location.search).has("scene-debug")
      )
        window.__banner = banner;
    };
    const run = () => void start().catch(fall);

    run();
    motion.addEventListener("change", run);
    return () => {
      motion.removeEventListener("change", run);
      stop();
    };
  }, [kind, locale]);

  return <div ref={host} aria-hidden="true" className="banner-scene" />;
}
