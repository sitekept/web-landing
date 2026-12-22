import type { SiteLocale } from "@/i18n/locale";
import { createClock, type Frozen } from "./clock";
import { readHomeDom, type HomeDom } from "./dom";
import type { Engine } from "./engine";
import { SCROLL_SCREENS, STORY_SCREENS, sceneAt } from "./timeline";
import type { Quality } from "./types";

/** Outil de contrôle : en développement, ou avec `?scene-debug`. */
interface SceneDebug {
  readonly shown: boolean;
  readonly ready: Promise<void> | undefined;
  /** Écrans à faire défiler, pause du site vitrine comprise. */
  readonly screens: number;
  state(): { at: number; showcase: number; finale: number; scene: string };
  /** Fige la progression et le temps ; sans argument, tout repart. */
  freeze(moment?: Partial<Frozen> & { time?: number; wave?: number }): void;
  stats(): ReturnType<Engine["stats"]> | undefined;
  probe(): ReturnType<Engine["probe"]> | undefined;
}

declare global {
  interface Window {
    __scene?: SceneDebug;
  }
}

/** Sans WebGL 2, la scène ne peut pas tourner. */
function hasWebGl(): boolean {
  const context = document.createElement("canvas").getContext("webgl2");
  context?.getExtension("WEBGL_lose_context")?.loseContext();
  return Boolean(context);
}

function savesData(): boolean {
  const { connection } = navigator as Navigator & {
    connection?: { saveData?: boolean };
  };
  return Boolean(connection?.saveData);
}

function pickQuality(): Quality {
  const touch = window.matchMedia("(pointer: coarse)").matches;
  const { deviceMemory = 8 } = navigator as Navigator & {
    deviceMemory?: number;
  };
  return touch || window.innerWidth < 768 || deviceMemory < 4 ? "low" : "high";
}

/** Attend que la page soit chargée et calme, ou que la lecture commence. */
function whenCalm(signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const done = () => {
      window.removeEventListener("load", onLoad);
      window.removeEventListener("scroll", done);
      resolve();
    };
    const onLoad = () => {
      if ("requestIdleCallback" in window)
        requestIdleCallback(done, { timeout: 800 });
      else setTimeout(done, 150);
    };
    signal.addEventListener("abort", done, { once: true });
    window.addEventListener("scroll", done, { passive: true, once: true });
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });
  });
}

/**
 * Passe à la version fixe, sans perdre sa place : le texte lu, ou la section
 * affichée, reste au même endroit de l'écran.
 */
function showStatic({ story, finale }: Pick<HomeDom, "story" | "finale">) {
  if (story.dataset.story === "static") return;
  const { top, bottom } = story.getBoundingClientRect();
  const screen = window.innerHeight;
  const reading = -top / Math.max(bottom - top - screen, 1);
  story.dataset.story = "static";
  finale.dataset.finale = "static";
  const jump = (distance: number) =>
    window.scrollBy({ top: distance, behavior: "instant" });
  if (bottom < screen) jump(story.getBoundingClientRect().bottom - bottom);
  else if (top < 0) {
    const now = story.getBoundingClientRect();
    jump(now.top + reading * Math.max(now.height - screen, 0));
  }
}

/** La mise en page épinglée est-elle en place ? (voir `home.css`) */
const isPinned = (stage: HTMLElement) =>
  getComputedStyle(stage).position === "sticky";

/** Démarre l'accueil : les textes tout de suite, la 3D une fois la page calme. */
export async function bootHome(
  host: HTMLElement,
  locale: SiteLocale,
  signal: AbortSignal
): Promise<void> {
  const dom = readHomeDom(host);
  // Mouvement réduit, ou navigateur sans les règles nécessaires : la page est
  // déjà dans sa version fixe, complète.
  if (!isPinned(dom.stage)) return;
  if (savesData() || !hasWebGl()) return showStatic(dom);

  const clock = createClock(dom);
  let engine: Engine | undefined;

  const stop = () => {
    engine?.dispose();
    engine = undefined;
    clock.dispose();
    if (window.__scene === debug) delete window.__scene;
  };
  const fall = () => {
    stop();
    showStatic(dom);
  };

  const debug: SceneDebug = {
    get shown() {
      return engine?.shown ?? false;
    },
    get ready() {
      return engine?.ready;
    },
    screens: SCROLL_SCREENS,
    state: () => ({
      at: clock.at(),
      showcase: clock.showcase(),
      finale: clock.finale(),
      scene: sceneAt(clock.at()),
    }),
    freeze(moment) {
      engine?.freezeTime(moment?.time ?? null);
      engine?.freezeWave(moment?.wave ?? null);
      const progress = moment?.at ?? moment?.finale;
      clock.freeze(
        progress === undefined
          ? null
          : {
              at: moment?.at ?? STORY_SCREENS,
              showcase: moment?.showcase,
              finale: moment?.finale ?? 0,
            }
      );
    },
    stats: () => engine?.stats(),
    probe: () => engine?.probe(),
  };
  if (
    process.env.NODE_ENV === "development" ||
    new URLSearchParams(window.location.search).has("scene-debug")
  )
    window.__scene = debug;

  signal.addEventListener("abort", stop, { once: true });
  await whenCalm(signal);
  if (signal.aborted) return;
  try {
    const { createEngine } = await import("./engine");
    if (signal.aborted) return;
    engine = createEngine({
      dom,
      clock,
      locale,
      quality: pickQuality(),
      signal,
      onLost: fall,
    });
  } catch (error) {
    if (signal.aborted) return;
    console.error(error);
    signal.removeEventListener("abort", stop);
    fall();
  }
}
