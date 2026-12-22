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
