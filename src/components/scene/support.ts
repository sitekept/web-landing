import type { Quality } from "./home/types";

/** Sans WebGL 2, aucune scène ne peut tourner. */
export function hasWebGl(): boolean {
  const context = document.createElement("canvas").getContext("webgl2");
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return Boolean(context);
}

export function savesData(): boolean {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  return Boolean(connection?.saveData);
}

export function pickQuality(): Quality {
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const { deviceMemory = 8 } = navigator as Navigator & {
    deviceMemory?: number;
  };
  return touch || window.innerWidth < 768 || deviceMemory < 4 ? "low" : "high";
}

/** Attend que la page soit chargée, puis que le navigateur soit au repos. */
export function whenLoaded(signal: AbortSignal): Promise<void> {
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

/** Au prochain moment libre du navigateur, entre deux images. */
export function calmly(): Promise<void> {
  return new Promise((resolve) => {
    if ("requestIdleCallback" in window) requestIdleCallback(() => resolve(), { timeout: 1500 });
    else setTimeout(resolve, 100);
  });
}
