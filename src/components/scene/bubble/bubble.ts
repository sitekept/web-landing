import { clamp01 } from "../home/track";
import { hasWebGl, savesData } from "../support";
import type { BubbleView } from "./engine";
import { isBehindText } from "./legibility";
import { readTurn } from "./other-sphere";
import { placeAt, restAt, sizeFor, type Room } from "./path";

/** `NEXT_PUBLIC_SCENE=off` coupe la 3D : la bulle garde son image fixe. */
const SCENE_ENABLED = process.env.NEXT_PUBLIC_SCENE !== "off";

/** Image de la bulle, sans WebGL, en économie de données ou en mouvement réduit. */
const STILL = "/bulle/sphere.webp";

/** Opacité dans un espace libre : ordinateur, puis téléphone. */
const CLEAR = { wide: 0.95, narrow: 0.6 } as const;
/** Derrière un texte : il garde un contraste de 4,5:1 au moins, sur chaque fond. */
const FAINT = 0.14;

/** Elle apparaît entre ces deux défilements, en pixels. */
const APPEAR = [24, 160] as const;

/** Temps mis pour rejoindre sa place ; pour s'effacer ; pour revenir. En secondes. */
const FOLLOW = 0.42;
const FADE_OUT = 0.07;
const FADE_IN = 0.45;

/** Arrêtée, elle respire à cadence basse, puis s'endort. */
const BREATH = { height: 3, frame: 50, lasts: 9, ends: 2 } as const;

/**
 * Cachée, elle veille encore un peu après le dernier défilement, en secondes : à
 * l'accueil, la scène finit de bouger après lui.
 */
const WATCH = 1.5;

/** Le texte n'est sondé qu'à cet intervalle, en millisecondes. */
const PROBE = 80;
/** Pendant le défilement, le texte est cherché plus loin, en pixels au plus. */
const AHEAD = 40;

export interface Bubble {
  /** La page a changé sous elle. */
  visit(): void;
  dispose(): void;
}

/** Laisse passer la scène de la page, chargée au même moment. */
const later = () =>
  new Promise<void>((resolve) =>
    setTimeout(() => {
      if ("requestIdleCallback" in window) requestIdleCallback(() => resolve(), { timeout: 1500 });
      else resolve();
    }, 900)
  );

/**
 * La bulle IA : elle accompagne le défilement, sous le contenu de la page. La
 * page n'est jamais retenue : la bulle lit le défilement et le suit en retard.
 * `still` : mouvement réduit, l'image reste immobile dans la marge de droite.
 */
export function createBubble(host: HTMLElement, { still }: { still: boolean }): Bubble {
  const page = host.parentElement ?? document.body;
  const ball = document.createElement("div");
  ball.className = "ai-bubble-ball";
  host.append(ball);

  const room: Room = { width: 1, height: 1, size: 0, gutter: 0 };
  let end = 0;
  /** Prête à se montrer : le canvas ou l'image est en place. */
  let dressed = false;
  let dressing = false;
  let view: BubbleView | null = null;
  let live = SCENE_ENABLED && !still && !savesData() && hasWebGl();
  let disposed = false;

  const at = { x: 0, y: 0 };
  const speed = { x: 0, y: 0 };
  let placed = false;
  let opacity = 0;
  let behind = false;
  let probed = 0;
  let probedAt = 0;
  /** Temps propre à la bulle : il ralentit et s'arrête quand elle s'endort. */
  let time = 0;
  let last = 0;
  let calm = 0;
  let frame = 0;
  let timer = 0;

  function measure() {
    const { clientWidth: width, clientHeight: height } = host;
    const size = sizeFor(width);
    // Même marge que les sections du site : 80rem de large au plus.
    const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
    const side = width < 40 * rem ? 1.25 * rem : 2 * rem;
    Object.assign(room, { width, height, gutter: Math.max(side, (width - 80 * rem) / 2) });
    end = document.documentElement.scrollHeight - window.innerHeight;
    if (size === room.size) return;
    room.size = size;
    ball.style.width = ball.style.height = `${size}px`;
    view?.resize(size);
  }

  /** Va chercher la 3D, ou l'image. Une seule fois, au premier besoin. */
  async function dress() {
    if (dressing || disposed) return;
    dressing = true;
    if (live) {
      try {
        await later();
        if (disposed) return;
        const { createBubbleView } = await import("./engine");
        if (disposed) return;
        const made = await createBubbleView(room.size, undress);
        if (disposed) return made.dispose();
        view = made;
        view.resize(room.size);
        ball.replaceChildren(view.canvas);
      } catch (error) {
        console.error(error);
        live = false;
      }
    }
    if (!live) {
      const image = new Image();
      image.alt = "";
      image.src = STILL;
      await image.decode().catch(() => {});
      if (disposed) return;
      ball.replaceChildren(image);
    }
    dressed = true;
    wake();
  }

  /** La carte graphique a lâché : l'image prend le relais. */
  function undress() {
    view?.dispose();
    view = null;
    live = dressed = dressing = false;
    void dress();
  }

  /** Ressort amorti : elle rejoint sa place sans à-coup et sans la dépasser. */
  function follow(axis: "x" | "y", goal: number, step: number) {
    const pull = 2 / FOLLOW;
    const gap = at[axis] - goal;
    const push = (speed[axis] + pull * gap) * step;
    const fade = Math.exp(-pull * step);
    speed[axis] = (speed[axis] - pull * push) * fade;
    at[axis] = goal + (gap + push) * fade;
  }

  /** Avance d'un pas ; rend vrai si quelque chose bouge encore. */
  function move(now: number, step: number): boolean {
    const scroll = window.scrollY;
    const turn = readTurn(still);
    const seen = clamp01((scroll - turn.from - APPEAR[0]) / (APPEAR[1] - APPEAR[0]));
    const present = Math.min(turn.open, turn.from > 0 ? 1 : seen);
    if (present > 0 && !dressed) void dress();

    const goal = still
      ? { x: room.width - restAt(room), y: room.height / 2 }
      : placeAt(scroll, turn.from, end, room);
    // Invisible, elle est déjà à sa place : elle n'arrive jamais de loin.
    if (!placed || still || opacity === 0) {
      Object.assign(at, goal);
      speed.x = speed.y = 0;
      placed = true;
    } else {
      follow("x", goal.x, step);
      follow("y", goal.y, step);
    }

    const radius = room.size / 2;
    if (still) behind = restAt(room) + radius > room.gutter;
    else if (present > 0 && now - probed >= PROBE) {
      probed = now;
      const ahead = Math.min(Math.abs(scroll - probedAt), AHEAD);
      probedAt = scroll;
      behind = isBehindText(at.x, at.y, radius + ahead, page);
    }
    const clear = room.width < 768 ? CLEAR.narrow : CLEAR.wide;
    const shown = dressed ? Math.min(behind ? FAINT : clear, clear * present) : 0;
    opacity = still
      ? shown
      : opacity + (shown - opacity) * (1 - Math.exp(-step / (shown < opacity ? FADE_OUT : FADE_IN)));
    // Une autre sphère revient à l'écran : la bulle lui laisse la place aussitôt.
    opacity = Math.min(opacity, clear * turn.open);
    if (Math.abs(shown - opacity) < 0.004) opacity = shown;

    const away = Math.hypot(at.x - goal.x, at.y - goal.y);
    return opacity !== shown || away > 0.3 || Math.hypot(speed.x, speed.y) > 2;
  }

  function paint() {
    const lift = still ? 0 : BREATH.height * Math.sin(time * 1.1);
    const radius = room.size / 2;
    const { style } = ball;
    style.transform = `translate3d(${(at.x - radius).toFixed(2)}px, ${(at.y - radius + lift).toFixed(2)}px, 0)`;
    style.opacity = opacity.toFixed(3);
    style.visibility = opacity > 0 ? "visible" : "hidden";
    if (opacity > 0) view?.draw(time);
  }

  function tick(now: number) {
    frame = timer = 0;
    if (disposed || document.hidden) return;
    const real = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    const step = Math.min(real, 0.05);
    const moving = move(now, step);
    calm = moving ? 0 : calm + real;
    const pace = clamp01((BREATH.lasts - calm) / BREATH.ends);
    time += Math.min(real, 0.1) * pace;
    paint();

    if (moving) frame = requestAnimationFrame(tick);
    else if (calm < WATCH || (opacity > 0 && !still && pace > 0))
      timer = window.setTimeout(() => (frame = requestAnimationFrame(tick)), BREATH.frame);
    else last = 0;
  }

  /** Quelque chose a changé : la boucle repart, ou reprend sa pleine cadence. */
  function wake() {
    calm = 0;
    if (frame || disposed || document.hidden) return;
    window.clearTimeout(timer);
    timer = 0;
    frame = requestAnimationFrame(tick);
  }

  function rest() {
    cancelAnimationFrame(frame);
    window.clearTimeout(timer);
    frame = timer = last = 0;
  }

  const onVisibility = () => (document.hidden ? rest() : wake());
  // La fenêtre, ou la hauteur de la page : un volet ouvert, une image arrivée.
  const resizes = new ResizeObserver(() => {
    measure();
    wake();
  });
  resizes.observe(host);
  resizes.observe(page);
  window.addEventListener("scroll", wake, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  measure();
  // L'accueil a sa propre 3D : la bulle n'y charge la sienne qu'à son tour.
  if (!document.querySelector("[data-story]")) void dress();
  wake();

  return {
    visit() {
      opacity = 0;
      placed = behind = false;
      measure();
      wake();
    },
    dispose() {
      disposed = true;
      rest();
      resizes.disconnect();
      window.removeEventListener("scroll", wake);
      document.removeEventListener("visibilitychange", onVisibility);
      view?.dispose();
      ball.remove();
    },
  };
}
