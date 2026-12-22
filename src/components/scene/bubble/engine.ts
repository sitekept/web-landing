import { PerspectiveCamera, Scene, Vector3, WebGLRenderer } from "three";
import { createSphereRig } from "../home/sphere-rig";
import { createBackdrop } from "../sphere";
import { calmly } from "../support";

/** Comme les autres scènes ; à cette taille, davantage ne se voit pas. */
const DENSITY = 2;
const FOV = 34;
/** Part du canvas prise par la sphère : le bord arrondi du CSS coupe juste au verre. */
const FILL = 0.985;
const TALK = 0.35;

export interface BubbleView {
  readonly canvas: HTMLCanvasElement;
  /** `size` : côté du canvas, en pixels CSS. */
  resize(size: number): void;
  /** Dessine la sphère à cet instant, en secondes. */
  draw(time: number): void;
  dispose(): void;
}

/**
 * La sphère de l'accueil, seule, dans un petit canvas opaque : son fond marine
 * fait la boule de verre, visible aussi sur la page blanche des Tarifs. Toujours
 * la version légère, sans réfraction. `onLost` : la carte graphique l'a lâchée.
 */
export async function createBubbleView(size: number, onLost: () => void): Promise<BubbleView> {
  // Une étape par moment libre : à l'accueil, tout se fait pendant l'animation.
  const renderer = new WebGLRenderer({ antialias: true, powerPreference: "low-power" });
  const canvas = renderer.domElement;
  await calmly();
  const scene = new Scene();
  const camera = new PerspectiveCamera(FOV, 1, 0.1, 50);
  const half = Math.tan((FOV * Math.PI) / 360);
  camera.position.z = Math.sqrt(1 + 1 / (half * FILL) ** 2);
  const backdrop = createBackdrop();
  const sphere = createSphereRig("low", backdrop);
  const position = new Vector3();
  scene.add(backdrop.object, sphere.object);
  let disposed = false;

  const lost = (event: Event) => {
    event.preventDefault();
    if (!disposed) onLost();
  };
  canvas.addEventListener("webglcontextlost", lost);

  const view: BubbleView = {
    canvas,
    resize(next) {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, DENSITY));
      renderer.setSize(next, next, false);
    },
    draw(time) {
      sphere.set({ position, scale: 1, turn: 0, time, talk: TALK });
      sphere.prepare(renderer, camera);
      renderer.render(scene, camera);
    },
    dispose() {
      disposed = true;
      canvas.removeEventListener("webglcontextlost", lost);
      sphere.dispose();
      backdrop.dispose();
      renderer.dispose();
      if (!renderer.getContext().isContextLost()) renderer.forceContextLoss();
      canvas.remove();
    },
  };
  try {
    await calmly();
    view.resize(size);
    sphere.set({ position, scale: 1, turn: 0, time: 0, talk: TALK });
    await renderer.compileAsync(scene, camera);
    await calmly();
    view.draw(0);
  } catch (error) {
    view.dispose();
    throw error;
  }
  return view;
}
