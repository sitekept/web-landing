import {
  Group,
  Scene,
  WebGLRenderTarget,
  WebGLRenderer,
  type Object3D,
} from "three";
import type { SiteLocale } from "@/i18n/locale";
import { MARINE, createBackdrop } from "../sphere";
import { createTextureStore } from "./assets";
import { LOGO_FRAME, applyShot, createCamera, createCameraPath } from "./camera";
import type { Clock } from "./clock";
import type { HomeDom } from "./dom";
import { headerBar, measureLayout } from "./layout";
import { buildRoute } from "./route";
import { createAds } from "./scenes/ads";
import { MORPH, OUT, createCompanion, createCompanionPath } from "./scenes/companion";
import { createCrm } from "./scenes/crm";
import { createShockwave } from "./scenes/shockwave";
import { createShop } from "./scenes/shop";
import { createThreadAndSphere } from "./scenes/thread-and-sphere";
import { createSphereRig } from "./sphere-rig";
import { createStrand } from "./strand";
import { HERO_EXIT, STORY_SCREENS } from "./timeline";

/** Un moment du palier des pubs : la caméra y est posée. */
const ADS_REST = 6.7;
import type { Quality, Shot, Stage, StoryScene, View } from "./types";
import { clamp01 } from "./track";
import { createWave } from "./wave";
import { probeRects } from "./probe";

/** Densité d'image, et plafond de pixels calculés par image. */
const DENSITY: Record<Quality, { ratio: number; pixels: number }> = {
  high: { ratio: 2, pixels: 5_400_000 },
  low: { ratio: 1.5, pixels: 1_600_000 },
};

/** Échantillons du fil le long du S. */
const LOGO_SAMPLES: Record<Quality, number> = { high: 420, low: 300 };

/** Fin de page : la sphère a fini de devenir le S. La bulle IA attend ce signal. */
const FORMED = MORPH[1];
/** Fin de page : le S dessiné en SVG prend le relais du S en 3D. */
const HANDOFF = [0.93, 0.985] as const;

export interface EngineOptions {
  dom: HomeDom;
  clock: Clock;
  locale: SiteLocale;
  quality: Quality;
  signal: AbortSignal;
  /** La carte graphique a lâché la page : il faut passer à la version fixe. */
  onLost: () => void;
}

export interface Engine {
  /** Image affichée : 3D visible, S en SVG effacé. */
  readonly shown: boolean;
  /** Toutes les scènes sont chargées et préparées. */
  readonly ready: Promise<void>;
  /** Temps figé en secondes ; `null` : en direct. */
  freezeTime(time: number | null): void;
  /** Onde de choc figée, en secondes depuis son départ ; `null` : en direct. */
  freezeWave(seconds: number | null): void;
  stats(): { calls: number; triangles: number; textures: number; ratio: number };
  /** Contrôle : rectangles à l'écran des logos et des appareils. */
  probe(): ReturnType<typeof probeRects>;
  dispose(): void;
}

/**
 * Le moteur : un canvas fixe derrière la page, une boucle, une caméra. Il ne
 * connaît que l'ordre des scènes ; leurs mouvements sont dans leurs fichiers.
 */
export function createEngine({
  dom,
  clock,
  locale,
  quality,
  signal,
  onLost,
}: EngineOptions): Engine {
  const renderer = new WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(MARINE.marine);
  renderer.info.autoReset = false;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "home-canvas";
  dom.host.appendChild(canvas);

  const scene = new Scene();
  const camera = createCamera();
  const backdrop = createBackdrop();
  const sphere = createSphereRig(quality, backdrop);
  const textures = createTextureStore(renderer, signal);
  scene.add(backdrop.object, sphere.object);

  const wave = createWave();
  let layout = measureLayout(dom);
  let route = buildRoute(layout.orientation, LOGO_SAMPLES[quality]);
  const strand = createStrand(route, quality);
  scene.add(strand.object);

  let shotAt: ReturnType<typeof createCameraPath>;
  let companionAt: ReturnType<typeof createCompanionPath>;
  let scenes: StoryScene[] = [];
  let ready = new Set<StoryScene>();
  let frozenTime: number | null = null;
  let shown = false;
  let disposed = false;
  let lastKey = "";

  const started = performance.now();
  /** Partagé avec les scènes : un seul objet, mis à jour sur place. */
  const view: View = { width: 1, height: 1, nav: 0, adsScale: 1, crmFloor: 1 };

  function aim() {
    shotAt = createCameraPath(layout);
    companionAt = createCompanionPath(layout, shotAt(STORY_SCREENS, 0));
    view.width = layout.width;
    view.height = layout.height;
    view.nav = layout.nav;
    view.adsScale = shotAt(ADS_REST, 0).scale;
    view.crmFloor = layout.zones.crm.y + layout.zones.crm.height;
    const { ratio, pixels } = DENSITY[quality];
    const { width, height } = layout;
    renderer.setPixelRatio(
      Math.min(
        window.devicePixelRatio,
        ratio,
        Math.sqrt(pixels / (width * height))
      )
    );
    renderer.setSize(width, height, false);
    backdrop.setAspect(width / height);
    // Le haut de l'image s'efface sous la barre de navigation (`home.css`).
    canvas.style.setProperty("--scene-nav", `${layout.nav.toFixed(1)}px`);
    lastKey = "";
  }

  function draw() {
    const at = clock.at();
    const finale = clock.finale();
    const scroll = window.scrollY;
    const blast = wave.update(at, performance.now());
    const time = frozenTime ?? (performance.now() - started) / 1000;
    // L'écran final monte par-dessus la fin de l'histoire : seul le vrai
    // défilement dit qu'elle est finie.
    const after = scroll > layout.page.storyEnd;
    const told = shotAt(at, blast);
    const shot = after ? companionAt(scroll, told) : told;

    // Le S final est posé en SVG : immobile et net, la 3D peut s'arrêter.
    const handed = Math.min(
      Math.max((finale - HANDOFF[0]) / (HANDOFF[1] - HANDOFF[0]), 0),
      1
    );
    if (shown) {
      dom.finaleLetter.style.opacity = String(handed);
      dom.finaleStage.style.setProperty("--pose", String(handed));
      if (finale >= FORMED) dom.finale.dataset.sphere = "gone";
      else delete dom.finale.dataset.sphere;
    }
    const away = handed === 1 || shot.y < -shot.scale * OUT || shot.y > layout.height + shot.scale * OUT;
    const resting = after && away;
    // Rien à voir bouger : une seule image du fond, puis plus aucun calcul.
    const key = resting ? `fond-${handed}` : "";
    if (resting && key === lastKey) return;
    lastKey = key;

    applyShot(camera, shot, layout);
    if (shown) lead(at, shot);
    const { cast } = stage;
    if (cast.computer) cast.computer.object.visible = false;
    if (cast.phone) cast.phone.object.visible = false;
    cast.logos?.hide();
    sphere.object.visible = false;
    const { finaleTitle } = layout.page;
    const covered = clamp01((scroll - (finaleTitle - layout.height)) / (layout.height * 0.15));
    const frame = { at, showcase: clock.showcase(), finale, time, wave: blast, covered, shot };
    for (const item of scenes) if (ready.has(item)) item.update(frame);
    if (resting) sphere.object.visible = false;

    renderer.info.reset();
    if (sphere.object.visible) sphere.prepare(renderer, camera);
    renderer.render(scene, camera);
    if (!shown) show();
  }

  /**
   * Le titre monte avec le haut du S, un peu moins vite, et s'efface en
   * montant : il n'est plus visible quand il atteint la barre de navigation.
   */
  function lead(at: number, shot: Shot) {
    const { style } = dom.headline;
    const away = at > HERO_EXIT[1];
    style.visibility = away ? "hidden" : "";
    if (away) return;
    const top = ({ y, scale, target }: Shot) => y - (LOGO_FRAME[1] / 2 - target.y) * scale;
    const shift = 0.75 * (top(shot) - top(shotAt(0, 0)));
    const { headline, nav } = layout;
    const room = Math.max(headline.top - nav - 4, 1);
    const left = headline.top + shift - nav - 4;
    style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0)`;
    style.opacity = String(Math.min(Math.max(left / room, 0), 1) ** 0.7);
  }

  /** Première image prête : elle apparaît sous le S en SVG, qui s'efface. */
  function show() {
    shown = true;
    clock.releaseHeadline();
    dom.story.dataset.scene = "on";
    dom.finale.dataset.scene = "on";
    canvas.classList.add("is-shown");
  }

  const stage: Stage = {
    renderer,
    scene,
    camera,
    quality,
    locale,
    orientation: layout.orientation,
    route,
    view,
    texture: textures.get,
    cast: { sphere, strand, computer: null, phone: null, logos: null },
  };

  /**
   * Compile les matériaux et envoie les objets au GPU avant qu'on les voie, en
   * les dessinant une fois dans une image minuscule.
   */
  async function warm(object: Object3D) {
    const hidden: Object3D[] = [];
    const culled: Object3D[] = [];
    const reveal = () =>
      object.traverse((child) => {
        if (!child.visible) hidden.push(child);
        if (child.frustumCulled) culled.push(child);
        child.visible = true;
        child.frustumCulled = false;
      });
    const restore = () => {
      for (const child of hidden.splice(0)) child.visible = false;
      for (const child of culled.splice(0)) child.frustumCulled = true;
    };
    await renderer.compileAsync(object, camera, scene);
    if (disposed) return;
    reveal();
    const target = new WebGLRenderTarget(4, 4);
    const alone = new Scene();
    const parent = object.parent;
    alone.add(object);
    renderer.setRenderTarget(target);
    renderer.render(alone, camera);
    renderer.setRenderTarget(null);
    parent?.add(object);
    target.dispose();
    restore();
  }

  function build() {
    const guide = createThreadAndSphere(stage);
    const companion = createCompanion(stage);
    const later = [
      createShop(stage),
      createCrm(stage),
      createAds(stage),
      createShockwave(stage),
    ];
    scenes = [guide, ...later, companion];
    ready = new Set([guide, companion]);
    for (const item of scenes) {
      item.object.visible = false;
      scene.add(item.object);
    }
    return later;
  }

  /** Une scène après l'autre : le réseau et le GPU restent disponibles. */
  async function prepare(list: StoryScene[]) {
    for (const item of list) {
      await item.prepare();
      if (disposed || !scenes.includes(item)) return;
      await warm(item.object);
      if (disposed || !scenes.includes(item)) return;
      item.object.visible = true;
      ready.add(item);
      lastKey = "";
    }
  }

  function clear() {
    for (const item of scenes) {
      item.object.removeFromParent();
      item.dispose();
    }
    scenes = [];
    Object.assign(stage.cast, { computer: null, phone: null, logos: null });
  }

  function resize() {
    const turned = layout.orientation;
    layout = measureLayout(dom);
    aim();
    if (layout.orientation === turned) return;
    // Téléphone tourné : le décor change, les images déjà chargées resservent.
    clear();
    route = buildRoute(layout.orientation, LOGO_SAMPLES[quality]);
    strand.setRoute(route);
    stage.orientation = layout.orientation;
    stage.route = route;
    readyAll = prepare(build()).catch(report);
  }

  function report(error: unknown) {
    if (disposed || signal.aborted) return;
    console.error(error);
    onLost();
  }

  let pending = 0;
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => {
      if (!disposed) resize();
    });
  });

  const onVisibility = () =>
    renderer.setAnimationLoop(document.hidden ? null : draw);
  const onContextLost = (event: Event) => {
    event.preventDefault();
    if (!disposed) onLost();
  };

  aim();
  let readyAll = prepare(build()).catch(report);
  observer.observe(dom.host);
  observer.observe(dom.story);
  observer.observe(dom.finale);
  const header = headerBar();
  if (header) observer.observe(header);
  canvas.addEventListener("webglcontextlost", onContextLost);
  document.addEventListener("visibilitychange", onVisibility);
  // Le fil et la sphère sont compilés avant la première image.
  Promise.all([
    renderer.compileAsync(strand.object, camera, scene),
    renderer.compileAsync(sphere.object, camera, scene),
    renderer.compileAsync(new Group().add(backdrop.object.clone()), camera, scene),
  ]).then(() => {
    if (!disposed) onVisibility();
  }, report);

  return {
    get shown() {
      return shown;
    },
    get ready() {
      return readyAll;
    },
    freezeTime(time) {
      frozenTime = time;
    },
    freezeWave: wave.freeze,
    stats: () => ({
      calls: renderer.info.render.calls,
      triangles: renderer.info.render.triangles,
      textures: renderer.info.memory.textures,
      ratio: renderer.getPixelRatio(),
    }),
    probe: () => probeRects(stage.cast, camera, layout.width, layout.height, layout.nav, scene),
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      cancelAnimationFrame(pending);
      observer.disconnect();
      canvas.removeEventListener("webglcontextlost", onContextLost);
      document.removeEventListener("visibilitychange", onVisibility);
      clear();
      textures.dispose();
      strand.dispose();
      sphere.dispose();
      backdrop.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
      delete dom.story.dataset.scene;
      delete dom.finale.dataset.scene;
      delete dom.finale.dataset.sphere;
      dom.finaleLetter.style.opacity = "";
      dom.finaleStage.style.removeProperty("--pose");
      dom.headline.style.transform = "";
      dom.headline.style.visibility = "";
      dom.headline.style.opacity = "";
      canvas.style.removeProperty("--scene-nav");
    },
  };
}
