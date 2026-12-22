import type {
  Group,
  PerspectiveCamera,
  Scene,
  Texture,
  WebGLRenderer,
} from "three";
import type { SiteLocale } from "@/i18n/locale";
import type { Device } from "../devices";
import type { LogoRing } from "./logo-ring";
import type { Route } from "./route";
import type { SphereRig } from "./sphere-rig";
import type { Strand } from "./strand";

export type Quality = "high" | "low";
export type Orientation = "landscape" | "portrait";

/** Rectangle à l'écran, en pixels CSS depuis le coin haut gauche. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Zones de l'image où cadrer un objet. Mesurées dans la page. */
export type ZoneName = "letter" | "full" | "sphere" | "shop" | "crm" | "ads" | "end";

/** Après l'histoire : de quoi faire voyager la petite sphère dans la page. */
export interface PageMarks {
  /** Défilement auquel l'histoire se termine. */
  storyEnd: number;
  /** Milieu de l'espace entre les réalisations et la méthode, dans la page. */
  gap: number;
  /** Hauteur de cet espace. */
  gapHeight: number;
  /** Marge libre à droite des sections. */
  gutter: number;
  /** Haut de la dernière section, dans la page. */
  finaleTop: number;
  /** Bas du dernier texte avant l'écran final. */
  textEnd: number;
  /** Distance pendant laquelle la dernière section reste collée à l'écran. */
  finaleHold: number;
  /** Place du S final dans l'écran, une fois la section collée. */
  finaleLetter: Box;
  /** Titre de la section des réalisations, à sa place de repos, dans la page. */
  workTitle: number;
}

export interface Layout {
  orientation: Orientation;
  /** Taille du canvas : toute la fenêtre, barre d'adresse du mobile repliée. */
  width: number;
  height: number;
  /** Bas de la barre de navigation : rien de la scène ne se montre au-dessus. */
  nav: number;
  /** Haut du titre au repos. */
  headline: { top: number };
  zones: Record<ZoneName, Box>;
  page: PageMarks;
}

/** Un cadrage : le point visé, d'où on le regarde, et où il tombe à l'écran. */
export interface Shot {
  target: { x: number; y: number; z: number };
  /** Angle autour de l'axe vertical. 0 : de face. π : de derrière. */
  turn: number;
  /** Hauteur du regard. Positif : la caméra domine l'objet. */
  tilt: number;
  /** Pixels CSS par unité de scène, dans le plan visé. */
  scale: number;
  /** Où tombe le point visé, en pixels CSS. */
  x: number;
  y: number;
}

export interface Frame {
  /** Progression de l'histoire, en écrans. La seule horloge des mouvements. */
  at: number;
  /** Arrivée du site vitrine dans les écrans, de 0 à 1 (voir `timeline.ts`). */
  showcase: number;
  /** Progression du dernier écran, de 0 à 1. */
  finale: number;
  /** Secondes : vie ambiante uniquement (respiration, parole, énergie). */
  time: number;
  /** Secondes depuis le départ de l'onde de choc (voir `wave.ts`). */
  wave: number;
  /**
   * Le titre de la section suivante est à l'écran, de 0 à 1. Lu sur le vrai
   * défilement : après un geste très rapide, l'histoire n'a pas encore rattrapé.
   */
  covered: number;
  shot: Shot;
}

/** Le cadre réel, pour ce qui doit tenir dans l'image quelle que soit sa forme. */
export interface View {
  /** En pixels CSS. */
  width: number;
  height: number;
  /** Bas de la barre de navigation. */
  nav: number;
  /** Pixels par unité de scène au palier des pubs. */
  adsScale: number;
}

/** Les objets partagés par plusieurs scènes. */
export interface Cast {
  sphere: SphereRig;
  strand: Strand;
  computer: Device | null;
  phone: Device | null;
  logos: LogoRing | null;
}

/** Ce que le moteur met à disposition d'une scène. */
export interface Stage {
  renderer: WebGLRenderer;
  scene: Scene;
  camera: PerspectiveCamera;
  quality: Quality;
  locale: SiteLocale;
  cast: Cast;
  orientation: Orientation;
  route: Route;
  /** Mis à jour à chaque changement de taille. */
  view: View;
  /** Image de `public/scene/`, décodée. Libérée par le moteur. */
  texture(path: string): Promise<Texture>;
}

/**
 * Une scène de l'histoire. Pour en ajouter une : un fichier dans `scenes/`, une
 * ligne dans `engine.ts`, ses moments dans `timeline.ts`.
 */
export interface StoryScene {
  /** Objets propres à la scène, ajoutés et préparés par le moteur. */
  object: Group;
  /** Charge ce qu'il faut. Appelé une fois, bien avant l'entrée en scène. */
  prepare(): Promise<void>;
  /**
   * Place tout pour cette image, sans rien garder de la précédente : le même
   * moment donne la même image, dans un sens comme dans l'autre.
   */
  update(frame: Frame): void;
  dispose(): void;
}
