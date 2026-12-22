import type { Group, Texture, Vector3 } from "three";
import type { BannerFormat } from "@/components/site/service-banner/frames";
import type { SiteLocale } from "@/i18n/locale";
import type { Triple } from "../home/track";
import type { Quality, View } from "../home/types";

export interface BannerStage {
  quality: Quality;
  locale: SiteLocale;
  /** Le cadre réservé dans la page. Mis à jour à chaque changement de taille. */
  view: View;
  /** Image de `public/scene/`, décodée. Libérée par le moteur. */
  texture(path: string): Promise<Texture>;
}

export interface BannerFrame {
  format: BannerFormat;
  /** Secondes depuis la première image. 0 : la pose de l'image fixe. */
  time: number;
  /** Présence du mouvement lent, de 0 (première image) à 1. */
  life: number;
  /** Angle de la caméra autour de l'axe vertical. */
  turn: number;
  /** Charge de la sphère, de 0 à 1 ; elle retombe à 0 une fois l'onde passée. */
  charge: number;
  /** Secondes depuis le départ de l'onde ; 0 avant. */
  wave: number;
  /** Part du chemin parcouru par le front jusqu'à `point`. */
  pulse(point: Vector3): number;
  /**
   * Passage du front sur un objet. `near` : de son milieu à son bord touché le
   * premier. `lit` : allumé, de 0 à 1. `since` : secondes depuis le contact.
   */
  hit(point: Vector3, near?: number): { lit: number; since: number };
  /** Lumière d'un écran, d'un panneau ou d'un logo, de `DIM` à 1. */
  light(lit: number): number;
  /** Contour lumineux d'un appareil. */
  glow(lit: number): number;
  /** Repousse un objet : il s'écarte de la sphère, recule, et revient. */
  push(point: Vector3, since: number): Vector3;
}

/** Où se tient la sphère pendant l'ouverture. */
export interface SphereSpot {
  at: Triple;
  radius: number;
  /** Un objet opaque passe devant elle. */
  masked?: boolean;
}

/** Ce que montre une page service. */
export interface Subject {
  object: Group;
  /** Point visé, au centre du cadre. */
  target: Record<BannerFormat, Triple>;
  /** Angles de la caméra, en degrés. */
  turn: number;
  tilt: number;
  sphere: Record<BannerFormat, SphereSpot>;
  /** Taille de l'onde. 1 : celle de l'accueil. */
  wave: Record<BannerFormat, number>;
  /** La sphère est le sujet de la page : elle est là au repos, et reste. */
  stays?: boolean;
  prepare(): Promise<void>;
  update(frame: BannerFrame): void;
  dispose(): void;
}
