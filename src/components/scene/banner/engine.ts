import { Color, MathUtils, Scene, WebGLRenderer } from "three";
import { FRAMES, WIDE_QUERY, type BannerFormat } from "@/components/site/service-banner/frames";
import type { ServiceBannerKind } from "@/content/services";
import type { SiteLocale } from "@/i18n/locale";
import { createTextureStore } from "../home/assets";
import { applyShot, createCamera } from "../home/camera";
import type { Quality, View } from "../home/types";
import { createBackdrop } from "../sphere";
import { OPENING, createOpening } from "./opening";
import { layOverPage } from "./over-page";
import { createAdsRing } from "./subjects/ads";
import { createCrmPanels } from "./subjects/crm";
import { createSite } from "./subjects/site";
import { createSphereAlone } from "./subjects/sphere";
import type { BannerStage, Subject } from "./types";

/** Densité d'image, et plafond de pixels calculés par image. */
const DENSITY: Record<Quality, { ratio: number; pixels: number }> = {
  high: { ratio: 2, pixels: 5_400_000 },
  low: { ratio: 1.5, pixels: 1_600_000 },
};

const SUBJECTS: Record<ServiceBannerKind, (stage: BannerStage) => Subject> = {
  laptop: createSite,
  panels: createCrmPanels,
  sphere: createSphereAlone,
  phone: createAdsRing,
};

/** Une image en retard ne doit pas faire sauter un morceau de l'ouverture. */
const LONGEST_STEP = 0.05;

export interface BannerOptions {
  kind: ServiceBannerKind;
  locale: SiteLocale;
  quality: Quality;
  /** Couvre tout le haut de la page, derrière le texte : l'onde le traverse. */
  host: HTMLElement;
  /** Le cadre de l'image fixe : l'élément s'y pose. */
  box: HTMLElement;
  signal: AbortSignal;
  /** La première image est dessinée : l'image fixe peut s'effacer. */
  onShown: () => void;
  /** Plus de 3D possible : l'image fixe doit revenir. */
  onLost: (error?: unknown) => void;
}

export interface Banner {
  /** Fige le temps, en secondes depuis la première image ; `null` : en direct. */
  freeze(time: number | null): void;
  state(): { time: number; running: boolean; ends: number; calls: number; triangles: number; textures: number };
  dispose(): void;
}

/** La bannière 3D d'une page service : un canvas transparent, une boucle. */
export function createBanner({ kind, locale, quality, host, box, signal, onShown, onLost }: BannerOptions): Banner {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.info.autoReset = false;
  const canvas = renderer.domElement;
  canvas.className = "banner-canvas";
  host.appendChild(canvas);

  const scene = new Scene();
  const camera = createCamera();
  const page = new Color(getComputedStyle(host).getPropertyValue("--color-night").trim());
  // Jamais dessiné : seules ses couleurs servent, au verre de la sphère.
  const backdrop = createBackdrop();
  for (const { value } of [backdrop.uniforms.uBase, backdrop.uniforms.uHalo, backdrop.uniforms.uEdge])
    value.copy(page);

  const textures = createTextureStore(renderer, signal);
  const view: View = { width: 1, height: 1, nav: 0, adsScale: 1, crmFloor: 1 };
  const subject = SUBJECTS[kind]({ quality, locale, view, texture: textures.get });
  const opening = createOpening(quality, backdrop, subject);
  scene.add(subject.object, opening.object);

  const wide = window.matchMedia(WIDE_QUERY);
  const size = { width: 1, height: 1 };
  /** Décalage du cadre dans le canvas, de -1 à 1, et sa part du canvas. */
  const lens = { x: 0, y: 0, width: 1, height: 1 };
  let format: BannerFormat = "wide";
  let scale = 1;
  let time = 0;
  let frozen: number | null = null;
  let last = 0;
  let seen = false;
  let ready = false;
  let running = false;
  let disposed = false;

  function measure() {
    format = wide.matches ? "wide" : "compact";
    const outer = host.getBoundingClientRect();
    const inner = box.getBoundingClientRect();
    if (outer.width === 0 || inner.width === 0) return;
    const [width, height] = [outer.width, outer.height];
    Object.assign(size, { width, height });
    Object.assign(view, { width: inner.width, height: inner.height });
    scale = inner.width / FRAMES[kind][format][0];
    view.adsScale = scale;
    lens.width = inner.width / width;
    lens.height = inner.height / height;
    lens.x = (2 * (inner.left - outer.left + inner.width / 2)) / width - 1;
    lens.y = 1 - (2 * (inner.top - outer.top + inner.height / 2)) / height;
    canvas.style.setProperty("--banner-floor", `${(inner.bottom - outer.top).toFixed(1)}px`);
    const { ratio, pixels } = DENSITY[quality];
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, ratio, Math.sqrt(pixels / (width * height)))
    );
    renderer.setSize(width, height, false);
  }

  /** Cadre l'élément dans son cadre, puis ouvre l'objectif à tout le canvas. */
  function aim(turn: number, life: number) {
    const [x, y, z] = subject.target[format];
    applyShot(
      camera,
      {
        target: { x, y: y + 0.02 * life * Math.sin(time * 0.7), z },
        turn,
        tilt: MathUtils.degToRad(subject.tilt) + 0.012 * life * Math.sin(time * 0.37),
        scale,
        x: view.width / 2,
        y: view.height / 2,
      },
      view
    );
    const m = camera.projectionMatrix.elements;
    m[0] *= lens.width;
    m[8] = m[8] * lens.width - lens.x;
    m[5] *= lens.height;
    m[9] = m[9] * lens.height - lens.y;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  }

  function draw() {
    const at = frozen ?? time;
    const still = opening.read(at, format, 0);
    const turn =
      MathUtils.degToRad(subject.turn) + (subject.stays ? 0 : 0.075 * still.life * Math.sin(at * 0.42));
    const frame = opening.read(at, format, turn);
    aim(turn, frame.life);
    subject.update(frame);
    opening.update(frame);
    renderer.info.reset();
    opening.prepare(renderer, camera);
    renderer.render(scene, camera);
  }

  function tick(now: number) {
    if (last > 0) time += Math.min((now - last) / 1000, LONGEST_STEP);
    last = now;
    draw();
  }

  /** La boucle ne tourne que si la bannière est à l'écran, onglet visible. */
  function schedule() {
    const wanted = ready && seen && !document.hidden && !disposed;
    if (wanted === running) return;
    running = wanted;
    last = 0;
    renderer.setAnimationLoop(wanted ? tick : null);
    if (wanted && time === 0) onShown();
  }

  const lost = (error?: unknown) => {
    if (!disposed && !signal.aborted) onLost(error);
  };
  const onContextLost = (event: Event) => {
    event.preventDefault();
    lost();
  };
  let pending = 0;
  const resizes = new ResizeObserver(() => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => {
      if (disposed) return;
      measure();
      if (ready) draw();
    });
  });
  const sight = new IntersectionObserver(([entry]) => {
    seen = entry.isIntersecting;
    schedule();
  });

  canvas.addEventListener("webglcontextlost", onContextLost);
  document.addEventListener("visibilitychange", schedule);
  resizes.observe(host);
  resizes.observe(box);
  sight.observe(host);
  measure();

  async function prepare() {
    await subject.prepare();
    // Page quittée pendant le chargement : ce qui vient d'arriver est libéré.
    if (disposed) return subject.dispose();
    // Une image au milieu de l'onde, jamais montrée : tout part au GPU.
    frozen = OPENING.blast + 0.2;
    const middle = opening.read(frozen, format, 0);
    subject.update(middle);
    opening.update(middle);
    layOverPage(scene, page);
    await renderer.compileAsync(scene, camera);
    if (disposed) return;
    draw();
    frozen = null;
    draw();
    ready = true;
    schedule();
  }
  prepare().catch(lost);

  return {
    freeze(at) {
      frozen = at;
      if (ready) draw();
    },
    state: () => ({
      time,
      running,
      ends: OPENING.end,
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      textures: renderer.info.memory.textures,
    }),
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      cancelAnimationFrame(pending);
      resizes.disconnect();
      sight.disconnect();
      canvas.removeEventListener("webglcontextlost", onContextLost);
      document.removeEventListener("visibilitychange", schedule);
      subject.dispose();
      opening.dispose();
      backdrop.dispose();
      textures.dispose();
      renderer.dispose();
      if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
