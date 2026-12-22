import { PerspectiveCamera, Scene, Timer, WebGLRenderer } from "three";
import {
  MARINE,
  createAiSphere,
  createBackdrop,
  type SphereQuality,
} from "@/components/scene/sphere";

export interface LaboInfo {
  quality: SphereQuality;
  calls: number;
  triangles: number;
  geometries: number;
  textures: number;
  programs: number;
  dpr: number;
  gpu: string;
}

export interface LaboState {
  ready: boolean;
  frames: number;
  info: LaboInfo | null;
  /** Fige la scène à un instant précis, sans recharger la page (mesures). */
  seek?: (at: { time: number; talk?: number; morph?: number }) => void;
}

declare global {
  interface Window {
    __labo?: LaboState;
  }
}

export interface LaboOptions {
  quality: SphereQuality;
  talk: number;
  morph: number;
  /** Temps figé en secondes ; `null` pour l'animation en direct. */
  frozenAt: number | null;
}

const FOV = 34;
const MAX_DPR = { high: 2, low: 1.5 } as const;

/** Monte la scène du labo dans `host`. Lève une erreur sans WebGL. */
export function startLabo(host: HTMLElement, options: LaboOptions) {
  const { quality } = options;
  let { frozenAt } = options;
  const state: LaboState = { ready: false, frames: 0, info: null };
  window.__labo = state;

  const renderer = new WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance",
  });
  renderer.setClearColor(MARINE.marine);
  // Les compteurs couvrent toute l'image, et non le seul dernier rendu.
  renderer.info.autoReset = false;
  renderer.domElement.style.display = "block";
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.appendChild(renderer.domElement);

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 50);
  const backdrop = createBackdrop();
  const sphere = createAiSphere({ quality, backdrop });
  scene.add(backdrop.object, sphere.object);

  const timer = new Timer();
  timer.connect(document);
  let talkTarget = options.talk;
  let talk = options.talk;
  sphere.setMorph(options.morph);

  const gl = renderer.getContext();
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const gpu = String(
    gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER)
  );

  function draw() {
    timer.update();
    // La voix monte et redescend en douceur, sans saut.
    if (frozenAt === null)
      talk += (talkTarget - talk) * (1 - Math.exp(-timer.getDelta() * 5));
    else talk = talkTarget;
    sphere.setTalking(talk);
    sphere.update(frozenAt ?? timer.getElapsed());
    renderer.info.reset();
    sphere.prepare(renderer, camera);
    renderer.render(scene, camera);

    state.frames++;
    const { render, memory, programs } = renderer.info;
    state.info = {
      quality,
      calls: render.calls,
      triangles: render.triangles,
      geometries: memory.geometries,
      textures: memory.textures,
      programs: programs?.length ?? 0,
      dpr: renderer.getPixelRatio(),
      gpu,
    };
    state.ready = true;
  }

  function resize() {
    const width = host.clientWidth;
    const height = host.clientHeight;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_DPR[quality]));
    renderer.setSize(width, height);
    camera.aspect = width / height;
    // La sphère tient 86 % de la hauteur, ou 94 % de la largeur en portrait.
    const half = Math.tan((FOV * Math.PI) / 360);
    const fit = Math.min(0.86, 0.94 * camera.aspect);
    camera.position.z = Math.sqrt(1 + 1 / (half * fit) ** 2);
    camera.updateProjectionMatrix();
    backdrop.setAspect(camera.aspect);
    if (frozenAt !== null) draw();
  }

  const observer = new ResizeObserver(resize);
  observer.observe(host);
  resize();

  // Onglet caché : plus aucune image calculée.
  const onVisibility = () =>
    renderer.setAnimationLoop(document.hidden ? null : draw);
  if (frozenAt === null) {
    document.addEventListener("visibilitychange", onVisibility);
    onVisibility();
  }

  state.seek = (at) => {
    renderer.setAnimationLoop(null);
    document.removeEventListener("visibilitychange", onVisibility);
    frozenAt = at.time;
    if (at.talk !== undefined) talkTarget = at.talk;
    if (at.morph !== undefined) sphere.setMorph(at.morph);
    draw();
  };

  return {
    setTalk(value: number) {
      talkTarget = value;
      if (frozenAt !== null) draw();
    },
    setMorph(value: number) {
      sphere.setMorph(value);
      if (frozenAt !== null) draw();
    },
    stop() {
      renderer.setAnimationLoop(null);
      document.removeEventListener("visibilitychange", onVisibility);
      observer.disconnect();
      timer.dispose();
      sphere.dispose();
      backdrop.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
      if (window.__labo === state) delete window.__labo;
    },
  };
}
