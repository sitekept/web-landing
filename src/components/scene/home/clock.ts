import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { HomeDom } from "./dom";
import {
  CAPTIONS,
  CAPTION_MOTION,
  FIRST_STOP,
  HERO_EXIT,
  SCROLL_SCREENS,
  showcaseAt,
  toScroll,
  toStory,
} from "./timeline";

/** Retard du mouvement sur le doigt ou la molette, en secondes. */
const SCRUB = 0.6;

/** Moment figé, pour les captures. `null` : le défilement reprend la main. */
export interface Frozen {
  at: number;
  /** Avancée du site vitrine ; par défaut, celle qui va avec `at`. */
  showcase?: number;
  finale: number;
}

/**
 * L'horloge de l'accueil. Une seule progression, donnée par le défilement et
 * amortie par GSAP : les textes s'y déplacent, la scène 3D la lit.
 */
export interface Clock {
  at(): number;
  /** Arrivée du site vitrine, de 0 à 1 : `at` ne bouge pas pendant ce temps. */
  showcase(): number;
  finale(): number;
  freeze(moment: Frozen | null): void;
  /** La scène 3D prend la main sur le titre : il suit alors le S. */
  releaseHeadline(): void;
  dispose(): void;
}

export function createClock(dom: HomeDom): Clock {
  /** Même règle que l'orientation de la scène (`layout.ts`). */
  const wide = () => dom.stage.clientWidth / Math.max(dom.stage.clientHeight, 1) > 0.95;
  gsap.registerPlugin(ScrollTrigger);
  // La barre d'adresse du mobile qui se replie n'est pas un changement de taille.
  ScrollTrigger.config({ ignoreMobileResize: true });

  let story!: gsap.core.Timeline;
  let finale!: gsap.core.Timeline;
  let headline!: gsap.core.Timeline;
  let frozen = false;

  const context = gsap.context(() => {
    story = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: dom.story,
        start: "top top",
        end: "bottom bottom",
        scrub: SCRUB,
        invalidateOnRefresh: true,
      },
    });
    // La timeline dure autant d'unités qu'il y a d'écrans à faire défiler. Un
    // moment du récit s'y place avec `toScroll`.
    story.set({}, {}, SCROLL_SCREENS);

    const [leave, gone] = HERO_EXIT;
    // Du même pas que le S : il glisse sous la navigation sans s'effacer.
    const exit = gsap.timeline({ defaults: { ease: "none" } });
    story.add(exit, 0);
    exit.to(
      dom.headline,
      {
        y: () => -0.62 * dom.stage.clientHeight,
        duration: gone - leave,
        ease: "power2.in",
      },
      leave
    );
    exit.set(dom.headline, { autoAlpha: 0 }, gone);
    headline = exit;
    story.to(dom.arrow, { autoAlpha: 0, duration: 0.12 }, 0.03);

    for (const [id, { enter, exit }] of Object.entries(CAPTIONS)) {
      const panel = dom.panels[id as keyof typeof CAPTIONS];
      const title = panel.querySelector("h2");
      const line = panel.querySelector("p");
      const enterFrom = { y: CAPTION_MOTION.rise, opacity: 0 };
      const settled = {
        y: 0,
        opacity: 1,
        duration: CAPTION_MOTION.enter,
        ease: "power2.out",
        immediateRender: true,
      };
      // Le texte du CRM s'efface sur place : les panneaux sont juste au-dessus.
      // Sur ordinateur, celui des pubs aussi : en montant, il irait au-devant
      // des logos du bas de la ronde, qui passent juste au-dessus.
      const still = () => id === "crm" || (id === "ads" && wide());
      const leaveTo = {
        y: () => (still() ? 0 : -56),
        opacity: 0,
        duration: CAPTION_MOTION.exit,
        ease: "power1.in",
      };
      story.fromTo(title, enterFrom, settled, toScroll(enter));
      story.fromTo(line, enterFrom, settled, toScroll(enter + CAPTION_MOTION.line));
      story.to(title, leaveTo, toScroll(exit));
      story.to(line, leaveTo, toScroll(exit + CAPTION_MOTION.lineExit));
    }

    finale = gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: dom.finale,
        start: "top bottom",
        end: "bottom bottom",
        scrub: SCRUB,
      },
    });
    finale.set({}, {}, 1);
  });

  // Page ouverte ou rechargée plus bas : on s'y place d'un coup.
  ScrollTrigger.refresh();
  for (const timeline of [story, finale]) {
    const trigger = timeline.scrollTrigger!;
    trigger.getTween()?.progress(1);
    timeline.progress(trigger.progress);
  }

  const toFirstStop = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    const { start, end } = story.scrollTrigger!;
    window.scrollTo({
      top: start + ((end - start) * toScroll(FIRST_STOP)) / SCROLL_SCREENS,
      behavior: "smooth",
    });
  };
  dom.arrow.addEventListener("click", toFirstStop);

  // Après un changement de taille ou une rotation, la hauteur de l'histoire
  // change : on se replace au même moment du récit, pas au même pixel.
  // La position est lue au moment même du changement de taille, avant que
  // ScrollTrigger ne recalcule ses bornes : c'est encore l'ancien récit.
  // Elle ne vaut que pour le recalcul qui suit ce changement de taille.
  let kept: number | null = null;
  let keptAt = 0;
  const keep = () => {
    const { start, end } = story.scrollTrigger!;
    const progress = (window.scrollY - start) / Math.max(end - start, 1);
    if (frozen) return;
    if (kept !== null && performance.now() - keptAt < 1500) return;
    kept = progress > 0 && progress < 1 ? progress : null;
    keptAt = performance.now();
  };
  const restore = () => {
    if (kept !== null && performance.now() - keptAt > 1500) kept = null;
    if (kept === null) return;
    const trigger = story.scrollTrigger!;
    const top = trigger.start + (trigger.end - trigger.start) * kept;
    kept = null;
    if (Math.abs(window.scrollY - top) < 2) return;
    window.scrollTo({ top, behavior: "instant" });
    trigger.update();
    trigger.getTween()?.progress(1);
  };
  window.addEventListener("resize", keep);
  ScrollTrigger.addEventListener("refresh", restore);

  return {
    at: () => toStory(story.time()),
    showcase: () => showcaseAt(story.time()),
    finale: () => finale.progress(),
    releaseHeadline() {
      headline.kill();
    },
    freeze(moment) {
      if (!moment && !frozen) return;
      frozen = Boolean(moment);
      for (const timeline of [story, finale]) {
        const trigger = timeline.scrollTrigger!;
        trigger.getTween()?.kill();
        if (moment) trigger.disable(false);
        else trigger.enable(false);
      }
      if (!moment) return;
      story.time(toScroll(moment.at, moment.showcase));
      finale.progress(moment.finale);
    },
    dispose() {
      dom.arrow.removeEventListener("click", toFirstStop);
      window.removeEventListener("resize", keep);
      ScrollTrigger.removeEventListener("refresh", restore);
      context.revert();
    },
  };
}
