import {
  BufferAttribute,
  Group,
  Mesh,
  PlaneGeometry,
  type BufferGeometry,
  type Material,
  type Texture,
} from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { ajouteHalo, createGlowLine, createGlowUniforms, type Reperes } from "./glow";
import {
  createAluminium,
  createBrushTexture,
  createContactShadow,
  createDark,
  createGlass,
  type DeviceQuality,
} from "./materials";
import { createScreen } from "./screen";
import { createStudioTexture } from "./studio";

export interface Device {
  /** Origine au centre de l'écran, face vers +Z, Y en haut. */
  object: Group;
  /** Image de l'écran ; `null` l'éteint. La texture reste à l'appelant. */
  setScreen(texture: Texture | null): void;
  /** Fondu entre deux écrans, de `a` (0) à `b` (1). */
  setScreenMix(a: Texture | null, b: Texture | null, t: number): void;
  /** Défilement : `a` monte et sort par le haut, `b` arrive par le bas (1). */
  setScreenScroll(a: Texture | null, b: Texture | null, t: number): void;
  /** Liseré lumineux de la tranche, de 0 (rien) à 1. */
  setGlow(value: number): void;
}

export interface Devices {
  /** Écran de 5,1 x 3,1875. */
  computer: Device;
  /** 2,75 de haut, écran 9:19,5. */
  phone: Device;
  dispose(): void;
}

export interface DevicesOptions {
  quality: DeviceQuality;
  /** Dossier des GLB. */
  path?: string;
}

const PIECES = ["alu", "noir", "verre", "ecran", "lisere"] as const;
type Piece = (typeof PIECES)[number];

/** À tenir à jour avec scripts/scene-3d/appareils. */
const ORDINATEUR: Reperes = {
  largeur: 5.28, hauteur: 3.3675, coin: 0.176, face: 0.003, dos: -0.14, rainure: -0.04, halo: 0.55,
};
const TELEPHONE: Reperes = {
  largeur: 1.3274, hauteur: 2.75, coin: 0.215, face: 0.003, dos: -0.126, rainure: -0.03, halo: 0.42,
};
const SOL = { y: -2.58375, z: -0.36 } as const;

/**
 * Les GLB stockent des entiers, remis à l'échelle par le nœud. On revient à
 * des positions réelles : tous les maillages partagent alors le même repère.
 */
function geometrieReelle(mesh: Mesh): BufferGeometry {
  mesh.updateWorldMatrix(true, false);
  const source = mesh.geometry.getAttribute("position");
  const positions = new Float32Array(source.count * 3);
  for (let i = 0; i < source.count; i++) {
    positions[i * 3] = source.getX(i);
    positions[i * 3 + 1] = source.getY(i);
    positions[i * 3 + 2] = source.getZ(i);
  }
  const attribut = new BufferAttribute(positions, 3);
  attribut.applyMatrix4(mesh.matrixWorld);
  mesh.geometry.setAttribute("position", attribut);
  mesh.geometry.computeBoundingSphere();
  mesh.geometry.computeBoundingBox();
  return mesh.geometry;
}

async function charge(loader: GLTFLoader, url: string) {
  const gltf = await loader.loadAsync(url);
  const pieces = new Map<string, BufferGeometry>();
  gltf.scene.traverse((objet) => {
    if (!(objet instanceof Mesh)) return;
    pieces.set(objet.name, geometrieReelle(objet));
    (objet.material as Material).dispose();
  });
  for (const nom of PIECES)
    if (!pieces.has(nom)) throw new Error(`${url} : maillage « ${nom} » absent`);
  return pieces as Map<Piece, BufferGeometry>;
}

/**
 * Charge et habille l'ordinateur et le téléphone. Navigateur seulement ; ne
 * touche à rien à l'import. Aucune lumière de scène n'est nécessaire.
 */
export async function createDevices({
  quality,
  path = "/scene/modeles/",
}: DevicesOptions): Promise<Devices> {
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const [ordinateur, telephone] = await Promise.all([
    charge(loader, `${path}ordinateur.glb`),
    charge(loader, `${path}telephone.glb`),
  ]);

  const environnement = createStudioTexture(quality === "high" ? 1024 : 512);
  const brosse = createBrushTexture();
  const noir = createDark(environnement);
  const verre = createGlass();
  const aJeter: { dispose(): void }[] = [
    environnement,
    brosse,
    noir.material,
    ...noir.textures,
    verre,
  ];

  function monte(
    nom: string,
    pieces: Map<Piece, BufferGeometry>,
    reperes: Reperes
  ): Device {
    const lueur = createGlowUniforms(reperes);
    const ecran = createScreen();
    const matieres: Record<Piece, Material> = {
      alu: createAluminium(quality, environnement, brosse, lueur),
      noir: noir.material,
      ecran: ecran.material,
      verre,
      lisere: createGlowLine(lueur),
    };
    const object = new Group();
    object.name = nom;
    for (const piece of PIECES) {
      const source = pieces.get(piece)!;
      const mesh = new Mesh(piece === "lisere" ? ajouteHalo(source) : source, matieres[piece]);
      mesh.name = piece;
      object.add(mesh);
      aJeter.push(mesh.geometry);
    }
    aJeter.push(matieres.alu, matieres.ecran, matieres.lisere);
    const lisere = object.getObjectByName("lisere")!;
    lisere.visible = false;
    // Le halo se place dans le shader, au fond : dessiné avant le reste.
    lisere.frustumCulled = false;
    lisere.renderOrder = -2;

    return {
      object,
      setScreen: ecran.set,
      setScreenMix: ecran.mix,
      setScreenScroll: ecran.scroll,
      setGlow(value) {
        lueur.uGlow.value = Math.min(Math.max(value, 0), 1);
        // Éteint : pas même un appel de dessin.
        lisere.visible = lueur.uGlow.value > 0;
      },
    };
  }

  const computer = monte("ordinateur", ordinateur, ORDINATEUR);
  const phone = monte("telephone", telephone, TELEPHONE);

  const ombre = new Mesh(new PlaneGeometry(2.9, 2.0), createContactShadow());
  ombre.name = "ombre";
  ombre.rotation.x = -Math.PI / 2;
  ombre.position.set(0, SOL.y - 0.002, SOL.z);
  ombre.renderOrder = -1;
  computer.object.add(ombre);
  aJeter.push(ombre.geometry, ombre.material);

  return {
    computer,
    phone,
    dispose() {
      computer.object.removeFromParent();
      phone.object.removeFromParent();
      for (const objet of aJeter) objet.dispose();
    },
  };
}
