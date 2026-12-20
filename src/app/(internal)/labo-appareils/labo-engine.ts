import {
  ACESFilmicToneMapping,
  Group,
  PerspectiveCamera,
  Scene,
  SRGBColorSpace,
  TextureLoader,
  WebGLRenderer,
  type Texture,
} from "three";
import { createDevices, type DeviceQuality, type Devices } from "@/components/scene/devices";
import { createMire } from "./mire";
import { VUES, type NomVue, type Vue } from "./vues";

export interface Reglages {
  vue: NomVue;
  /** Décalages ajoutés à la vue, en degrés. */
  azimut: number;
  hauteur: number;
  tour: number;
  glow: number;
  /** Fondu vers le deuxième écran. */
  mix: number;
}

export interface LaboAppareilsState {
  ready: boolean;
  quality: DeviceQuality;
  ecrans: string[];
  calls: number;
  triangles: number;
  gpu: string;
  /** Change la vue sans recharger la page, puis dessine une image. */
  seek: (reglages: Partial<Reglages>) => void;
}

declare global {
  interface Window {
    __appareils?: LaboAppareilsState;
  }
}

export interface LaboOptions {
  quality: DeviceQuality;
  fond: string;
  /** Contrôle : l'écran doit rester fidèle même avec un tone mapping. */
  aces: boolean;
  mire: boolean;
  ecrans: Partial<Record<"ordinateur" | "telephone", string[]>>;
}

const FOV = 28;
const MAX_DPR = { high: 2, low: 1.5 } as const;

async function images(urls: string[]): Promise<Texture[]> {
  const loader = new TextureLoader();
  return Promise.all(
    urls.map(async (url) => {
      const texture = await loader.loadAsync(url);
      texture.colorSpace = SRGBColorSpace;
      return texture;
    })
  );
}

/** Monte la page de test dans `host`. Rejette sans WebGL ou sans modèle. */
export async function startLabo(
  host: HTMLElement,
  options: LaboOptions,
  depart: Reglages,
  signal: AbortSignal
) {
  const { quality } = options;
  let reglages = depart;

  const renderer = new WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setClearColor(options.fond);
  if (options.aces) renderer.toneMapping = ACESFilmicToneMapping;
  renderer.domElement.style.display = "block";
  renderer.domElement.setAttribute("aria-hidden", "true");

  let devices: Devices | null = null;
  let textures: Texture[] = [];
  let demande = 0;
  const observer = new ResizeObserver(() => resize());

  function stop() {
    cancelAnimationFrame(demande);
    observer.disconnect();
    devices?.dispose();
    for (const texture of textures) texture.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
    if (window.__appareils === state) delete window.__appareils;
  }

  const gl = renderer.getContext();
  const debug = gl.getExtension("WEBGL_debug_renderer_info");
  const state: LaboAppareilsState = {
    ready: false,
    quality,
    ecrans: [],
    calls: 0,
    triangles: 0,
    gpu: String(gl.getParameter(debug ? debug.UNMASKED_RENDERER_WEBGL : gl.RENDERER)),
    seek(nouveaux) {
      reglages = { ...reglages, ...nouveaux };
      cancelAnimationFrame(demande);
      draw();
    },
  };

  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 60);
  const supportTelephone = new Group();
  let applique = () => {};
  scene.add(supportTelephone);

  try {
    devices = await createDevices({ quality });
    const urls = options.mire ? {} : options.ecrans;
    const [ordi, tel] = await Promise.all([
      images(urls.ordinateur ?? []),
      images(urls.telephone ?? []),
    ]);
    if (!ordi.length)
      ordi.push(
        createMire(1920, 1200, "Écran ordinateur", "#ffffff"),
        createMire(1920, 1200, "Deuxième écran", "#ffe7c2")
      );
    if (!tel.length)
      tel.push(
        createMire(1080, 2340, "Téléphone", "#ffffff"),
        createMire(1080, 2340, "Deuxième", "#d5f5e3")
      );
    textures = [...ordi, ...tel];
    state.ecrans = [...(urls.ordinateur ?? []), ...(urls.telephone ?? [])];
    if (signal.aborted) throw new DOMException("Arrêt", "AbortError");

    scene.add(devices.computer.object);
    supportTelephone.add(devices.phone.object);
    devices.computer.setScreen(ordi[0]);
    devices.phone.setScreen(tel[0]);
    applique = () => {
      const { computer, phone } = devices!;
      computer.setGlow(reglages.glow);
      phone.setGlow(reglages.glow);
      computer.setScreenMix(ordi[0], ordi[1 % ordi.length], reglages.mix);
      phone.setScreenMix(tel[0], tel[1 % tel.length], reglages.mix);
    };
  } catch (error) {
    stop();
    throw error;
  }

  function draw() {
    const vue: Vue = VUES[reglages.vue];
    const { computer, phone } = devices!;
    applique();
    computer.object.visible = vue.objet !== "telephone";
    phone.object.visible = vue.objet !== "ordinateur";
    supportTelephone.position.set(
      vue.objet === "duo" ? 2.75 : 0,
      vue.objet === "duo" ? -1.15 : 0,
      vue.objet === "duo" ? 1.1 : 0
    );
    phone.object.rotation.y = (((vue.tour ?? 0) + reglages.tour) * Math.PI) / 180;

    // En portrait, la caméra recule pour garder le cadre utile.
    const [cw, ch] = vue.cadre ?? [1, 1];
    const demi = Math.tan((FOV * Math.PI) / 360);
    const recul = Math.max(cw / camera.aspect, ch) / (2 * demi);
    const distance = camera.aspect < 1 ? Math.max(recul, vue.distance) : vue.distance;
    const az = ((vue.azimut + reglages.azimut) * Math.PI) / 180;
    const el = ((vue.hauteur + reglages.hauteur) * Math.PI) / 180;
    const [x, y, z] = vue.cible;
    camera.position.set(
      x + distance * Math.sin(az) * Math.cos(el),
      y + distance * Math.sin(el),
      z + distance * Math.cos(az) * Math.cos(el)
    );
    camera.lookAt(x, y, z);
    renderer.render(scene, camera);
    state.calls = renderer.info.render.calls;
    state.triangles = renderer.info.render.triangles;
    state.ready = true;
  }

  function planifie() {
    cancelAnimationFrame(demande);
    demande = requestAnimationFrame(draw);
  }

  function resize() {
    const { clientWidth: largeur, clientHeight: hauteur } = host;
    if (!largeur || !hauteur) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, MAX_DPR[quality]));
    renderer.setSize(largeur, hauteur);
    camera.aspect = largeur / hauteur;
    camera.updateProjectionMatrix();
    draw();
  }

  window.__appareils = state;
  host.appendChild(renderer.domElement);
  observer.observe(host);

  return {
    regle(nouveaux: Reglages) {
      reglages = nouveaux;
      planifie();
    },
    stop,
  };
}
