"use client";

import { useEffect } from "react";
import {
  careScene,
  finalScene,
  heroScene,
  pageTop,
  teamScene,
  visitScene,
  type Scene,
} from "./scenes";

const ALLOWED = "(prefers-reduced-motion: no-preference)";
const DESKTOP = "(min-width: 56.25rem)";

const root = () => document.documentElement;
const sections = () =>
  Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"));

/** Repère de lecture : une section, et la part déjà défilée. */
interface Place {
  index: number;
  part: number;
  /** Tout en bas de la page : y rester, quelles que soient les hauteurs. */
  atEnd: boolean;
}

function placeOf(y: number, view: number, bounds: Bounds[]): Place | null {
  const last = bounds.at(-1);
  const atEnd = !!last && y + view >= last.top + last.height - 4;
  for (let index = bounds.length - 1; index >= 0; index -= 1) {
    const { top, height } = bounds[index];
    if (y >= top) {
      return { index, part: Math.min((y - top) / height, 1), atEnd };
    }
  }
  return null;
}

interface Bounds {
  top: number;
  height: number;
}

const readBounds = (): Bounds[] =>
  sections().map((section) => ({
    top: pageTop(section),
    height: section.offsetHeight,
  }));

/** Remet le lecteur au même endroit quand les hauteurs ont changé. */
function returnTo(place: Place | null) {
  if (!place) return;
  if (place.atEnd) {
    window.scrollTo(0, root().scrollHeight);
    return;
  }
  const target = readBounds()[place.index];
  window.scrollTo(0, target.top + place.part * target.height);
}

async function startMotion() {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
  ]);
  gsap.registerPlugin(ScrollTrigger);
  // La barre d'un navigateur mobile qui se replie ne change rien aux scènes (svh).
  ScrollTrigger.config({ ignoreMobileResize: true });

  let running: { scene: Scene; timeline: gsap.core.Timeline }[] = [];

  // Dernier repère stable : taille d'écran, position, sections. Il ne bouge plus
  // dès que la largeur change, quel que soit l'ordre des événements d'une rotation.
  let width = window.innerWidth;
  let view = window.innerHeight;
  let y = window.scrollY;
  let bounds = readBounds();
  let place: Place | null = null;
  const isStable = () => !place && window.innerWidth === width;

  /** Rend un élément à sa feuille de style : une scène en flux normal n'en garde rien. */
  const touched = new Set<gsap.TweenTarget>();
  function reset() {
    gsap.set([...touched], {
      clearProps: "transform,opacity,visibility,clipPath,pointerEvents",
    });
    touched.clear();
  }

  function fill(scene: Scene, timeline: gsap.core.Timeline) {
    const [start, end] = scene.range();
    const length = end - start;
    timeline.clear();
    scene.build(timeline, length);
    timeline.getChildren().forEach((tween) =>
      (tween as gsap.core.Tween).targets().forEach((item) => {
        if (item instanceof Element) touched.add(item);
      })
    );
    // Cale la durée sur la distance exacte : un pixel défilé, une unité.
    timeline.set({}, {}, length);
  }

  const media = gsap.matchMedia();
  media.add({ desktop: DESKTOP, compact: "all" }, (context) => {
    const desktop = Boolean(context.conditions?.desktop);
    const find = (name: string) =>
      document.querySelector<HTMLElement>(`[data-scene="${name}"]`);
    const make: [string, (element: HTMLElement) => Scene][] = [
      ["hero", (element) => heroScene(element, desktop)],
      ["visit", (element) => visitScene(element, desktop)],
      ["care", (element) => careScene(element, desktop)],
      ["team", (element) => teamScene(element, desktop)],
      ["final", finalScene],
    ];

    running = make.flatMap(([name, create]) => {
      const element = find(name);
      if (!element) return [];
      const scene = create(element);
      const timeline = gsap.timeline({
        defaults: { ease: "none", immediateRender: false },
        scrollTrigger: {
          trigger: element,
          start: () => scene.range()[0],
          end: () => scene.range()[1],
          scrub: scene.scrub,
        },
      });
      fill(scene, timeline);
      return [{ scene, timeline }];
    });
    return () => {
      running = [];
      reset();
    };
  });

  const onRefreshInit = () => {
    reset();
    running.forEach(({ scene, timeline }) => fill(scene, timeline));
  };
  // Après un recalcul, chaque scène est mise d'emblée à sa place, sans rattrapage.
  const settleScenes = () => {
    running.forEach(({ scene, timeline }) => {
      const trigger = timeline.scrollTrigger;
      if (!trigger) return;
      trigger.getTween()?.progress(1);
      timeline.progress(scene.primed ?? 1, true).progress(0, true);
      timeline.progress(trigger.progress, true);
    });
  };
  const onRefresh = () => {
    settleScenes();
    if (isStable()) bounds = readBounds();
  };
  ScrollTrigger.addEventListener("refreshInit", onRefreshInit);
  ScrollTrigger.addEventListener("refresh", onRefresh);
  ScrollTrigger.refresh();
  root().setAttribute("data-motion-ready", "");

  // Rotation : même section, même avancement.
  let settle = 0;
  const onScroll = () => {
    if (isStable()) y = window.scrollY;
  };
  const onResize = () => {
    if (isStable()) {
      view = window.innerHeight;
      return;
    }
    width = window.innerWidth;
    place ??= placeOf(y, view, bounds);
    returnTo(place);
    window.clearTimeout(settle);
    settle = window.setTimeout(() => {
      // Le recalcul remet la position qu'il avait notée : on se replace après,
      // puis une image plus tard, certains navigateurs appliquant la leur.
      ScrollTrigger.refresh();
      const restore = () => {
        returnTo(place);
        ScrollTrigger.update();
        settleScenes();
      };
      restore();
      window.requestAnimationFrame(() => {
        restore();
        place = null;
        y = window.scrollY;
        view = window.innerHeight;
        bounds = readBounds();
      });
    }, 300);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onResize);

  // Un seul recalcul quand polices et photos déjà demandées sont là ;
  // `true` : il attend la fin d'un défilement en cours.
  let stopped = false;
  const loaded = new Promise<void>((resolve) => {
    if (document.readyState === "complete") resolve();
    else window.addEventListener("load", () => resolve(), { once: true });
  });
  void Promise.all([document.fonts.ready, loaded]).then(() => {
    if (!stopped) ScrollTrigger.refresh(true);
  });

  // Une scène proche prépare ses calques et décode ses photos, chargées ou en
  // cours de chargement ; l'ordre de téléchargement reste celui du navigateur.
  const near = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        target.toggleAttribute("data-live", isIntersecting);
        if (!isIntersecting || target.hasAttribute("data-decoded")) return;
        target.setAttribute("data-decoded", "");
        target.querySelectorAll("img").forEach((image) => {
          image.decode().catch(() => undefined);
        });
      });
    },
    { rootMargin: "100% 0px" }
  );
  sections().forEach((section) => near.observe(section));

  // Une fois la page chargée, les photos sont demandées trois écrans à l'avance,
  // en priorité normale : elles ne disputent pas le réseau à celle du héros.
  const ahead = new IntersectionObserver(
    (entries) => {
      entries.forEach(({ target, isIntersecting }) => {
        if (!isIntersecting) return;
        ahead.unobserve(target);
        target.querySelectorAll("img").forEach((image) => {
          image.loading = "eager";
        });
      });
    },
    { rootMargin: "300% 0px" }
  );
  void loaded.then(() => {
    if (!stopped) sections().forEach((section) => ahead.observe(section));
  });

  // Réseau lent : une photo pas encore là se fond dans son cadre à l'arrivée,
  // le rideau ne s'ouvre pas sur un aplat.
  const curtains = document.querySelectorAll<HTMLElement>("[data-curtain]");
  curtains.forEach((curtain) => {
    const image = curtain.querySelector("img");
    if (!image || image.complete) return;
    const show = () => curtain.removeAttribute("data-waiting");
    curtain.setAttribute("data-waiting", "");
    image.addEventListener("error", show, { once: true });
    image.addEventListener("load", () => image.decode().then(show, show), {
      once: true,
    });
  });

  // Au clavier, le bouton de fin peut être atteint avant d'être apparu.
  const action = document.querySelector<HTMLElement>("[data-final-action]");
  const onFocus = () => {
    if (action && Number(getComputedStyle(action).opacity) < 1)
      window.scrollTo(0, root().scrollHeight);
  };
  action?.addEventListener("focusin", onFocus);

  return () => {
    stopped = true;
    window.clearTimeout(settle);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", onResize);
    action?.removeEventListener("focusin", onFocus);
    near.disconnect();
    ahead.disconnect();
    curtains.forEach((curtain) => curtain.removeAttribute("data-waiting"));
    ScrollTrigger.removeEventListener("refreshInit", onRefreshInit);
    ScrollTrigger.removeEventListener("refresh", onRefresh);
    media.revert();
    reset();
    root().removeAttribute("data-motion-ready");
    sections().forEach((section) => {
      section.removeAttribute("data-live");
      section.removeAttribute("data-decoded");
    });
  };
}

/** Met la page en mouvement, et suit le réglage « réduire les animations ». */
export function ScrollMotion() {
  useEffect(() => {
    const allowed = window.matchMedia(ALLOWED);
    let stop: (() => void) | undefined;
    let run = 0;

    const setMotion = (on: boolean) => {
      if (root().hasAttribute("data-motion") === on) return;
      const place = placeOf(window.scrollY, window.innerHeight, readBounds());
      if (on) root().setAttribute("data-motion", "on");
      else root().removeAttribute("data-motion");
      returnTo(place);
    };

    const apply = () => {
      run += 1;
      const current = run;
      stop?.();
      stop = undefined;
      setMotion(allowed.matches);
      if (!allowed.matches) return;
      startMotion().then(
        (cleanup) => {
          if (current === run) stop = cleanup;
          else cleanup();
        },
        // Animation indisponible : la page complète, en flux normal.
        () => {
          if (current === run) setMotion(false);
        }
      );
    };

    apply();
    allowed.addEventListener("change", apply);
    return () => {
      run += 1;
      allowed.removeEventListener("change", apply);
      stop?.();
    };
  }, []);

  return null;
}
