import {
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  Texture,
  type WebGLRenderer,
} from "three";

/**
 * Images de la scène. Décodées hors du fil principal, envoyées au GPU avant
 * d'apparaître, libérées toutes ensemble.
 */
export function createTextureStore(renderer: WebGLRenderer, signal: AbortSignal) {
  const store = new Map<string, Promise<Texture>>();

  async function load(path: string): Promise<Texture> {
    const response = await fetch(`/scene/${path}`, { signal });
    if (!response.ok) throw new Error(`Image absente : ${path}`);
    const bitmap = await createImageBitmap(await response.blob(), {
      premultiplyAlpha: "none",
      colorSpaceConversion: "none",
    });
    const texture = new Texture(bitmap);
    texture.colorSpace = SRGBColorSpace;
    // Un bitmap ne se retourne pas à l'envoi : c'est la géométrie qui s'adapte.
    texture.flipY = false;
    texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
    texture.needsUpdate = true;
    if (signal.aborted) bitmap.close();
    else renderer.initTexture(texture);
    return texture;
  }

  return {
    get(path: string): Promise<Texture> {
      const known = store.get(path);
      if (known) return known;
      const loading = load(path);
      store.set(path, loading);
      return loading;
    },
    dispose() {
      for (const loading of store.values())
        loading.then(
          (texture) => {
            texture.dispose();
            (texture.image as ImageBitmap).close();
          },
          () => undefined
        );
      store.clear();
    },
  };
}

/** Rectangle de 1 sur 1 pour ces images : leur première ligne est en haut. */
export function createCardGeometry(): PlaneGeometry {
  const geometry = new PlaneGeometry(1, 1);
  const uv = geometry.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i));
  return geometry;
}

/** Une image affichée telle quelle : ni éclairage, ni correction. */
export function createCardMaterial(map: Texture): MeshBasicMaterial {
  return new MeshBasicMaterial({
    map,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
}

export function aspectOf(texture: Texture): number {
  const { width, height } = texture.image as ImageBitmap;
  return width / height;
}
