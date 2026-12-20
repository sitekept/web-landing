import {
  Camera,
  Color,
  Matrix4,
  Scene,
  SRGBColorSpace,
  Vector2,
  WebGLRenderTarget,
  type IUniform,
  type Object3D,
  type PerspectiveCamera,
  type Vector4,
  type WebGLRenderer,
} from "three";

/**
 * Au-delà, l'image du fil est un peu moins dense que l'écran, et le verre
 * l'agrandit : le coût de la bulle ne grandit plus avec la fenêtre.
 */
const MAX_SIDE = 2048;

/** La lueur n'est qu'un dégradé : elle se contente d'une image deux fois moindre. */
const SHINE = 0.5;

/** Les tailles d'image vont de 128 en 128 : on ne la recrée pas sans cesse. */
const STEP = 128;

const even = (size: number) => Math.ceil(size / 2) * 2;

/**
 * L'image du fil que le verre dévie, et celle de sa lueur.
 *
 * La transmission de Three redessine toute la scène, en plein écran. Ici, seul
 * le fil est dessiné, une seule fois, dans deux images cadrées sur la bulle : les
 * autres modèles de la page n'y passent jamais.
 */
export function createThreadPass(
  uniforms: {
    uFrame: IUniform<Vector4>;
    uCrop: IUniform<Vector4>;
    uThread: IUniform<unknown>;
    uShine: IUniform<unknown>;
  },
  thread: Object3D,
  halo: Object3D
) {
  const lens = new Camera();
  lens.matrixWorldAutoUpdate = false;
  const crop = new Matrix4();
  const screen = new Vector2();
  const clear = new Color();

  const colorSpace = SRGBColorSpace;
  const passes = [
    {
      object: thread,
      scene: new Scene(),
      scale: 1,
      target: new WebGLRenderTarget(1, 1, {
        colorSpace,
        samples: 4,
        resolveDepthBuffer: false,
      }),
    },
    {
      object: halo,
      scene: new Scene(),
      scale: SHINE,
      target: new WebGLRenderTarget(1, 1, { colorSpace, depthBuffer: false }),
    },
  ];
  for (const { scene, target } of passes) {
    scene.matrixAutoUpdate = false;
    target.scissorTest = true;
  }
  uniforms.uThread.value = passes[0].target.texture;
  uniforms.uShine.value = passes[1].target.texture;
  const full = passes[0].target;

  return {
    /** Sort le fil de la scène principale : c'est le verre qui le montrera. */
    take() {
      for (const { object, scene } of passes)
        if (object.parent !== scene) scene.add(object);
    },
    render(renderer: WebGLRenderer, camera: PerspectiveCamera, world: Matrix4) {
      renderer.getDrawingBufferSize(screen);
      const frame = uniforms.uFrame.value;

      // Cadre de la bulle, calé sur les pixels de l'écran : à densité égale,
      // l'image du fil et l'écran se superposent exactement.
      const left = Math.floor((frame.x * 0.5 + 0.5) * screen.x);
      const low = Math.floor((frame.y * 0.5 + 0.5) * screen.y);
      const wide = even((frame.z * 0.5 + 0.5) * screen.x - left);
      const high = even((frame.w * 0.5 + 0.5) * screen.y - low);
      if (wide < 1 || high < 1) return;
      const density = Math.min(1, MAX_SIDE / Math.max(wide, high));
      const width = even(wide * density);
      const height = even(high * density);

      const fits = (need: number, has: number) => need <= has && need > has / 3;
      const resize = !fits(width, full.width) || !fits(height, full.height);
      const roomX = resize ? Math.ceil(width / STEP) * STEP : full.width;
      const roomY = resize ? Math.ceil(height / STEP) * STEP : full.height;

      // De l'écran (-1 à 1) vers l'image : même cadrage pour l'objectif qui la
      // dessine et pour le verre qui la lit.
      const scaleX = screen.x / wide;
      const scaleY = screen.y / high;
      const shiftX = (screen.x - 2 * left) / wide - 1;
      const shiftY = (screen.y - 2 * low) / high - 1;
      // prettier-ignore
      crop.set(
        scaleX, 0, 0, shiftX,
        0, scaleY, 0, shiftY,
        0, 0, 1, 0,
        0, 0, 0, 1
      );
      const u = (0.5 * width) / roomX;
      const v = (0.5 * height) / roomY;
      uniforms.uCrop.value.set(
        scaleX * u,
        scaleY * v,
        (shiftX + 1) * u,
        (shiftY + 1) * v
      );

      lens.matrixWorld.copy(camera.matrixWorld);
      lens.matrixWorldInverse.copy(camera.matrixWorldInverse);
      lens.projectionMatrix.multiplyMatrices(crop, camera.projectionMatrix);
      lens.projectionMatrixInverse.copy(lens.projectionMatrix).invert();

      const before = renderer.getRenderTarget();
      const alpha = renderer.getClearAlpha();
      renderer.getClearColor(clear);
      renderer.setClearColor(0x000000, 0);
      for (const { scene, scale, target } of passes) {
        if (resize) target.setSize(roomX * scale, roomY * scale);
        target.viewport.set(0, 0, width * scale, height * scale);
        target.scissor.copy(target.viewport);
        scene.matrix.copy(world);
        scene.matrixWorldNeedsUpdate = true;
        renderer.setRenderTarget(target);
        renderer.clear();
        renderer.render(scene, lens);
      }
      renderer.setRenderTarget(before);
      renderer.setClearColor(clear, alpha);
    },
    dispose() {
      for (const { target } of passes) target.dispose();
    },
  };
}
