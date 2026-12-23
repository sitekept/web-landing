import type { gsap as Gsap } from "gsap";

/**
 * Scènes liées au défilement. Chacune a une seule timeline, dont le temps se
 * compte en pixels défilés : `build` la remplit à partir de la mise en page,
 * relue seulement à chaque recalcul (chargement, polices, rotation), jamais
 * pendant le défilement. Les étages fixes sont en CSS (`position: sticky`) ;
 * les états de départ aussi, sous `html[data-motion="on"]`.
 */
export type Timeline = ReturnType<typeof Gsap.timeline>;

export interface Scene {
  root: HTMLElement;
  /** Lissage, en secondes. */
  scrub: number;
  /** Début et fin, en position de défilement. */
  range: () => [start: number, end: number];
  /**
   * Avancement qui suffit à préparer toutes ses animations (1 par défaut),
   * quand aller jusqu'au bout aurait un effet visible.
   */
  primed?: number;
  build: (timeline: Timeline, length: number) => void;
}

const all = (root: Element, selector: string) =>
  Array.from(root.querySelectorAll<HTMLElement>(selector));

const one = (root: Element, selector: string) => {
  const element = root.querySelector<HTMLElement>(selector);
  if (!element) throw new Error(`Élément absent de la scène : ${selector}`);
  return element;
};

/** Distance au haut du document, sans les transformations en cours. */
export function pageTop(element: HTMLElement) {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

/** Hauteur d'écran une fois la barre du navigateur mobile repliée. */
function largeViewport() {
  const probe = document.createElement("div");
  probe.style.cssText =
    "position:absolute;visibility:hidden;width:0;height:100vh;height:100lvh";
  document.body.append(probe);
  const height = probe.offsetHeight;
  probe.remove();
  return height;
}

/** L'écran est-il assez haut pour l'étage fixe ? Seul le CSS en décide. */
const isFixed = (stage: HTMLElement) =>
  getComputedStyle(stage).position === "sticky";

/**
 * Le cadre du héros s'ouvre à tout l'écran. Le découpage part du cadre (marges
 * à zéro) et va au-delà, en marges négatives ; la photo grandit du même pas,
 * donc elle remplit toujours l'ouverture.
 */
export function heroScene(root: HTMLElement, desktop: boolean): Scene {
  const stage = one(root, "[data-stage]");
  const name = one(root, "[data-bar-name]");
  const copy = one(root, "[data-hero-copy]");
  const title = one(copy, "h1");
  const frame = one(root, "[data-hero-photo]");
  const layer = one(root, "[data-hero-layer]");
  const image = one(layer, "img");

  return {
    root,
    scrub: 0.45,
    // Au chargement, le titre est en train de monter : passer par
    // `visibility: hidden`, même un instant, casse son animation dans WebKit.
    primed: 0.07,
    range: () => [
      0,
      pageTop(root) + Math.max(root.offsetHeight - stage.offsetHeight, 1),
    ],
    build(timeline, length) {
      if (!isFixed(stage)) return;
      const width = stage.offsetWidth;
      const height = Math.max(stage.offsetHeight, largeViewport());
      const style = getComputedStyle(layer);
      const focusX = parseFloat(style.getPropertyValue("--foyer-x"));
      const focusY = parseFloat(style.getPropertyValue("--foyer-y"));
      const left = frame.offsetLeft;
      const top = frame.offsetTop;
      const right = width - left - frame.offsetWidth;
      const bottom = height - top - frame.offsetHeight;
      const scale = Math.max(
        width / layer.offsetWidth,
        height / layer.offsetHeight
      );
      // Le texte monte sans jamais atteindre le nom du cabinet.
      const gap =
        copy.offsetTop + title.offsetTop - name.offsetTop - name.offsetHeight;
      const lift = Math.min(0.07 * height, Math.max(gap - 4, 0));
      // Le texte s'efface d'abord, la photo ne passe pas dessous encore lisible.
      // Mobile : elle le recouvre en montant, il peut rester un peu plus.
      const fade = length * (desktop ? 0.25 : 0.38);
      const from = length * 0.06;
      const open = { duration: length * 0.76, ease: "power1.inOut" };

      timeline
        .fromTo(
          frame,
          { clipPath: "inset(0px 0px 0px 0px round 6px)" },
          {
            clipPath: `inset(${-top}px ${-right}px ${-bottom}px ${-left}px round 0px)`,
            ...open,
          },
          from
        )
        .fromTo(
          image,
          { x: 0, y: 0, scale: 1 },
          {
            x:
              (width - layer.offsetWidth * scale) * focusX -
              left -
              layer.offsetLeft,
            y:
              (height - layer.offsetHeight * scale) * focusY -
              top -
              layer.offsetTop,
            scale,
            ...open,
          },
          from
        )
        // `autoAlpha` : une fois effacé, le texte n'est ni cliquable ni focalisable.
        .fromTo(
          copy,
          { autoAlpha: 1, y: 0 },
          { autoAlpha: 0, y: -lift, duration: fade },
          0
        );
    },
  };
}

/** Quatre étapes dans un étage fixe. Unité : une hauteur d'étage. */
export function visitScene(root: HTMLElement, desktop: boolean): Scene {
  const stage = one(root, "[data-stage]");
  const bar = one(root, "[data-progress-bar]");
  const steps = all(root, "[data-step]").map((step) => ({
    photo: one(step, "[data-step-photo]"),
    image: one(step, "[data-step-photo] img"),
    copy: one(step, "[data-step-copy]"),
    words: all(step, "[data-word]"),
  }));
  /** L'animation commence un peu avant que l'étage se fige. */
  const lead = desktop ? 0.4 : 0.22;
  const fade = desktop ? 0.3 : 0.26;
  const lighting = desktop ? 0.2 : 0.18;
  const zoom = desktop ? 1.06 : 1.04;
  const shift = desktop ? 20 : 12;

  return {
    root,
    scrub: 0.45,
    range: () => {
      const unit = stage.offsetHeight;
      const top = pageTop(root);
      return [top - lead * unit, top + Math.max(root.offsetHeight - unit, 1)];
    },
    build(timeline, length) {
      if (!isFixed(stage)) return;
      const unit = stage.offsetHeight;
      const step = (length - lead * unit) / steps.length;
      const half = (fade / 2) * unit;
      const frozen = lead * unit;

      timeline.fromTo(
        bar,
        { scaleX: 0 },
        { scaleX: 1, duration: length - frozen },
        frozen
      );

      steps.forEach(({ photo, image, copy, words }, index) => {
        const change = frozen + index * step;
        const next = change + step;
        const from = index === 0 ? 0 : change - half;
        const last = index === steps.length - 1;
        const to = last ? length : next + half;

        timeline.fromTo(
          image,
          { scale: zoom },
          { scale: 1, duration: to - from },
          from
        );
        // La nouvelle photo monte par-dessus l'ancienne, encore pleine : le
        // fond n'apparaît jamais au milieu du fondu.
        if (index > 0) {
          timeline
            .fromTo(
              photo,
              { opacity: 0 },
              { opacity: 1, duration: 2 * half, ease: "sine.inOut" },
              from
            )
            .fromTo(
              copy,
              { opacity: 0, y: shift },
              { opacity: 1, y: 0, duration: half, ease: "sine.out" },
              change
            );
        }
        if (!last) {
          timeline
            .to(
              copy,
              { opacity: 0, y: -shift, duration: half, ease: "sine.in" },
              next - half
            )
            .set(photo, { opacity: 0 }, next + half);
        }

        const lit = lighting * unit;
        const each = lit * 0.3;
        timeline.fromTo(
          words,
          { opacity: 0.18 },
          { opacity: 1, duration: each, stagger: { amount: lit - each } },
          index === 0 ? 0.04 * unit : change + half * 0.2
        );
      });
    },
  };
}

/** Course verticale de chaque carte : de `from` à `to` pixels. */
const CARD_TRAVEL = {
  desktop: [
    { from: 70, to: -14 },
    { from: 130, to: -46 },
    { from: 100, to: -22 },
    { from: 180, to: -70 },
  ],
  compact: [
    { from: 36, to: -12 },
    { from: 60, to: -24 },
    { from: 40, to: -14 },
    { from: 64, to: -26 },
  ],
};

export function careScene(root: HTMLElement, desktop: boolean): Scene {
  const cards = all(root, "[data-card]");
  const travel = desktop ? CARD_TRAVEL.desktop : CARD_TRAVEL.compact;

  return {
    root,
    scrub: 0.5,
    range: () => passage(root),
    build(timeline) {
      const view = window.innerHeight;
      const start = pageTop(root) - view;
      cards.forEach((card, index) => {
        const enter = pageTop(card) - view - start;
        // Côte à côte, elles se suivent ; l'une sous l'autre, le défilement suffit.
        const delay = desktop ? index * 0.055 * view : 0;
        timeline
          .fromTo(
            card,
            { y: travel[index].from },
            {
              y: travel[index].to,
              duration: view + card.offsetHeight,
              ease: "sine.out",
            },
            enter
          )
          .fromTo(
            card,
            { opacity: 0 },
            { opacity: 1, duration: 0.2 * view },
            enter + delay + travel[index].from
          );
      });
    },
  };
}

/** Rideau fermé : le lieu s'ouvre de côté, les portraits de haut en bas. */
const CLOSED: Record<string, string> = {
  "lieu-1": "inset(0% 100% 0% 0%)",
  "lieu-2": "inset(0% 0% 0% 100%)",
};
const CLOSED_PORTRAIT = "inset(0% 0% 100% 0%)";
const OPEN = "inset(0% 0% 0% 0%)";

/** Décalage de profondeur, en pixels, pour chaque bloc. */
const DEPTH: Record<string, number> = {
  "lieu-1": 0,
  "portrait-1": 18,
  "portrait-2": 36,
  "portrait-3": 54,
  "lieu-2": 30,
};

export function teamScene(root: HTMLElement, desktop: boolean): Scene {
  const curtains = all(root, "[data-curtain]").map((curtain) => {
    const name = curtain.dataset.curtain ?? "";
    return {
      name,
      curtain,
      layer: one(curtain, "[data-curtain-image]"),
      // Un portrait bouge avec son nom.
      block: curtain.closest<HTMLElement>("li") ?? curtain,
    };
  });

  return {
    root,
    scrub: 0.5,
    range: () => passage(root),
    build(timeline) {
      const view = window.innerHeight;
      const start = pageTop(root) - view;
      const zoom = desktop ? 1.16 : 1.1;

      curtains.forEach(({ name, curtain, layer, block }) => {
        const enter = pageTop(block) - view - start;
        const height = curtain.offsetHeight;
        const depth = DEPTH[name] * (desktop ? 1 : 0.4);
        const crossing = view + block.offsetHeight;

        timeline
          .fromTo(
            curtain,
            { clipPath: CLOSED[name] ?? CLOSED_PORTRAIT },
            { clipPath: OPEN, duration: 0.55 * view, ease: "sine.out" },
            enter + 0.08 * view
          )
          .fromTo(
            layer,
            { scale: zoom, y: -0.03 * height },
            { scale: zoom - 0.1, y: 0.02 * height, duration: crossing },
            enter
          );
        if (depth) {
          timeline.fromTo(
            block,
            { y: depth },
            { y: -depth, duration: crossing },
            enter
          );
        }
      });
    },
  };
}

/**
 * Part du fondu où le vert foncé et le crème ont le même contraste avec le fond
 * (3,3:1). La phrase y change de couleur d'un coup : un échange progressif la
 * ferait passer par la teinte du fond, donc disparaître un instant.
 */
const EVEN_CONTRAST = 0.575;

/**
 * L'étage se fige avec sa phrase, le fond passe du crème au vert, puis vient le
 * bouton. Rien d'autre ne bouge. Unité : un écran.
 */
export function finalScene(root: HTMLElement): Scene {
  const stage = one(root, "[data-stage]");
  const veil = one(root, "[data-final-veil]");
  const dark = one(root, "[data-final-dark]");
  const light = one(root, "[data-final-light]");
  const action = one(root, "[data-final-action]");

  return {
    root,
    scrub: 0.6,
    range: () => {
      const unit = stage.offsetHeight;
      const top = pageTop(root);
      const bottom = top + root.offsetHeight;
      return [
        top,
        // Barre du navigateur repliée, la page s'arrête un peu plus tôt.
        Math.max(Math.min(bottom - unit, bottom - largeViewport()), top + 1),
      ];
    },
    build(timeline) {
      if (!isFixed(stage)) return;
      const unit = stage.offsetHeight;
      const from = 0.04 * unit;
      const turn = 0.9 * unit;
      // Inverse de `sine.inOut` : l'instant où le voile atteint cette opacité.
      const swap = from + (turn * Math.acos(1 - 2 * EVEN_CONTRAST)) / Math.PI;

      timeline
        .fromTo(
          veil,
          { opacity: 0 },
          { opacity: 1, duration: turn, ease: "sine.inOut" },
          from
        )
        .set(dark, { opacity: 0 }, swap)
        .set(light, { opacity: 1 }, swap)
        .fromTo(
          action,
          { opacity: 0, pointerEvents: "none" },
          { opacity: 1, pointerEvents: "auto", duration: 0.24 * unit },
          from + turn
        );
    },
  };
}

/** De l'entrée d'une section par le bas de l'écran à sa sortie par le haut. */
function passage(root: HTMLElement): [number, number] {
  const top = pageTop(root);
  return [top - window.innerHeight, top + root.offsetHeight];
}
