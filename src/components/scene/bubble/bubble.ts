import { clamp01 } from "../home/track";
import { calmly, hasWebGl, savesData } from "../support";
import type { BubbleView } from "./engine";
import { readLines, traceClearings } from "./legibility";
import { measurePerch, measureTurn } from "./other-sphere";
import { LAG, follow, placeAt, restAt, sizeFor, type Room } from "./path";

/** `NEXT_PUBLIC_SCENE=off` coupe la 3D : la bulle garde son image fixe. */
const SCENE_ENABLED = process.env.NEXT_PUBLIC_SCENE !== "off";

/** Image de la bulle, sans WebGL, en économie de données ou en mouvement réduit. */
const STILL = "/bulle/sphere.webp";

/** Opacité dans un espace libre : ordinateur, téléphone, et téléphone à l'accueil. */
const CLEAR = { wide: 0.95, narrow: 0.6, relay: 0.8 } as const;
/** Derrière un texte : il garde un contraste de 4,5:1 au moins, sur chaque fond. */
const FAINT = 0.14;

/** Elle apparaît entre ces deux défilements, en pixels. */
const APPEAR = [24, 160] as const;

/** Temps mis pour revenir, en secondes. Pour s'effacer, elle suit le défilement. */
const FADE_IN = 0.35;
/** Après avoir pâli, elle attend avant de revenir : jamais deux éclats de suite. */
const PATIENCE = 0.8;
/** À l'accueil, l'écran final passe vite : elle y prend le relais plus vite. */
const RELAY_IN = 0.12;

/** Plus loin que ce saut en une image, en pixels, elle repart de rien. */
const LEAP = 600;

/** Arrêtée, elle respire à cadence basse, puis s'endort. */
const BREATH = { height: 3, frame: 50, lasts: 9, ends: 2 } as const;

export interface Bubble {
  /** La page a changé sous elle. */
  visit(): void;
  dispose(): void;
}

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
  /** Part d'éclat permise à chaque défilement ; `null` : page pas encore relevée. */
  let clearing: ((scroll: number) => number) | null = null;
  let mapping = false;
  /** La page a changé depuis le dernier relevé. */
  let stale = false;
  let readTurn = measureTurn(still);
  /** Hauteur tenue sur l'écran final de l'accueil. Ailleurs, elle suit son trajet. */
  let perch: number | null = null;
  let end = 0;
  /** Prête à se montrer : le canvas ou l'image est en place. */
  let dressed = false;
  let dressing = false;
  let view: BubbleView | null = null;
  let live = SCENE_ENABLED && !still && !savesData() && hasWebGl();
  let disposed = false;

  /** Le défilement tel qu'elle le suit, en retard ; et sa vitesse. */
  let walked = window.scrollY;
  let speed = 0;
  let scrolled = window.scrollY;
  const at = { x: 0, y: 0 };
  let opacity = 0;
  /** Attente avant de revenir, en secondes. */
  let patience = 0;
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
    readTurn = measureTurn(still);
    relay.disconnect();
    const finale = document.querySelector("[data-finale]");
    if (finale) relay.observe(finale, { attributeFilter: ["data-sphere"] });
    perch = measurePerch(height, size, end);
    if (clearing) void map();
    if (size === room.size) return;
    room.size = size;
    ball.style.width = ball.style.height = `${size}px`;
    view?.resize(size);
  }

  /** Relève les textes de la page, sans gêner ce qui bouge. */
  async function map() {
    stale = true;
    if (mapping || still) return;
    mapping = true;
    while (stale) {
      await calmly();
      if (disposed) return;
      stale = false;
      const lines = readLines(page);
      await calmly();
      if (disposed) return;
      const { from } = readTurn();
      clearing = traceClearings({
        lines,
        place: (scroll) => goalAt(scroll, from),
        from,
        end,
        radius: room.size / 2,
        lag: perch === null ? LAG : 0,
        brief: perch !== null,
      });
    }
    mapping = false;
    wake();
  }

  /** Va chercher la 3D, ou l'image. Une seule fois, au premier besoin. */
  async function dress() {
    if (dressing || disposed) return;
    dressing = true;
    if (live) {
      try {
        // Hors de l'accueil, la scène de la page se charge au même moment.
        if (perch === null) await new Promise((resolve) => setTimeout(resolve, 900));
        await calmly();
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

  const goalAt = (scroll: number, from: number) =>
    perch === null
      ? placeAt(scroll, from, end, room)
      : { x: room.width - restAt(room), y: perch };

  /** Avance d'un pas ; rend vrai si quelque chose bouge encore. */
  function move(real: number, step: number): boolean {
    const scroll = window.scrollY;
    const turn = readTurn();
    const seen = clamp01((scroll - turn.from - APPEAR[0]) / (APPEAR[1] - APPEAR[0]));
    const present = Math.min(turn.open, turn.from > 0 ? 1 : seen);
    if ((present > 0 || turn.soon) && !dressing) void dress();
    if ((present > 0 || turn.soon) && !clearing && !mapping) void map();

    if (Math.abs(scroll - scrolled) > LEAP) {
      if (opacity > FAINT && perch === null) patience = PATIENCE;
      opacity = 0;
    }
    scrolled = scroll;
    // Invisible, elle est déjà à sa place : elle n'arrive jamais de loin.
    if (still || opacity === 0) {
      walked = scroll;
      speed = 0;
    } else ({ at: walked, speed } = follow(walked, speed, scroll, step));
    Object.assign(
      at,
      still ? { x: room.width - restAt(room), y: room.height / 2 } : goalAt(walked, turn.from)
    );

    const small = perch === null ? CLEAR.narrow : CLEAR.relay;
    const clear = room.width < 768 ? small : CLEAR.wide;
    let shown = 0;
    if (still) {
      const crowded = restAt(room) + room.size / 2 > room.gutter;
      shown = dressed ? Math.min(crowded ? FAINT : clear, clear * present) : 0;
      opacity = shown;
    } else {
      if (dressed && clearing)
        shown = Math.min(FAINT + (clear - FAINT) * clearing(scroll), clear * present);
      patience = Math.max(patience - real, 0);
      if (shown < opacity) {
        opacity = shown;
        patience = perch === null ? PATIENCE : 0;
      } else if (patience === 0) {
        const rise = perch === null ? FADE_IN : RELAY_IN;
        opacity += (shown - opacity) * (1 - Math.exp(-step / rise));
        if (shown - opacity < 0.004) opacity = shown;
      }
    }
    return opacity !== shown || Math.abs(walked - scroll) > 0.3 || Math.abs(speed) > 2;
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

  function tick() {
    frame = timer = 0;
    if (disposed || document.hidden) return;
    const now = performance.now();
    // Le défilement vient de la placer, dans cette même image.
    if (last && now - last < 4) return void (frame = requestAnimationFrame(tick));
    const real = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    const step = Math.min(real, 0.05);
    const moving = move(real, step);
    calm = moving ? 0 : calm + real;
    const breath = clamp01((BREATH.lasts - calm) / BREATH.ends);
    time += Math.min(real, 0.1) * breath;
    paint();

    if (moving) frame = requestAnimationFrame(tick);
    else if (opacity > 0 && !still && breath > 0)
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

  /** Défilement : elle est à jour avant toute autre lecture de cette image. */
  function onScroll() {
    if (opacity === 0 || disposed || document.hidden) return wake();
    calm = 0;
    cancelAnimationFrame(frame);
    window.clearTimeout(timer);
    tick();
  }

  function rest() {
    cancelAnimationFrame(frame);
    window.clearTimeout(timer);
    frame = timer = last = 0;
  }

  // À l'accueil, la scène rend ou reprend la place : dans l'image même.
  const relay = new MutationObserver(() => {
    if (opacity > 0 && readTurn().open === 0) {
      opacity = 0;
      paint();
    }
    wake();
  });
  const onVisibility = () => (document.hidden ? rest() : wake());
  // La fenêtre, ou la hauteur de la page : un volet ouvert, une image arrivée.
  const resizes = new ResizeObserver(() => {
    measure();
    wake();
  });
  resizes.observe(host);
  resizes.observe(page);
  // Un texte changé sans que la page change de hauteur : un prix, un volet.
  const edits = new MutationObserver(() => clearing && void map());
  edits.observe(page, {
    subtree: true,
    childList: true,
    characterData: true,
    attributeFilter: ["open", "hidden", "aria-expanded"],
  });
  window.addEventListener("scroll", onScroll, { passive: true });
  document.addEventListener("visibilitychange", onVisibility);
  measure();
  wake();

  return {
    visit() {
      opacity = patience = 0;
      clearing = null;
      scrolled = window.scrollY;
      measure();
      wake();
    },
    dispose() {
      disposed = true;
      rest();
      resizes.disconnect();
      relay.disconnect();
      edits.disconnect();
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVisibility);
      view?.dispose();
      ball.remove();
    },
  };
}
