import type { Color, Group, PerspectiveCamera, Texture, WebGLRenderer } from "three";
import type { BannerFormat } from "@/components/site/service-banner/frames";
import type { SiteLocale } from "@/i18n/locale";
import type { Triple } from "../home/track";
import type { Quality, View } from "../home/types";

/** Contour lumineux des appareils. */
export const GLOW = 0.32;

export interface BannerStage {
  quality: Quality;
  locale: SiteLocale;
  /** Fond de la page, qu'on voit autour de l'élément. */
  page: Color;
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
}

/** Ce que montre une page service. */
export interface Subject {
  object: Group;
  /** Point visé, au centre du cadre. */
  target: Record<BannerFormat, Triple>;
  /** Angles de la caméra, en degrés. */
  turn: number;
  tilt: number;
  /** La caméra ne tourne pas autour de lui. */
  still?: boolean;
  prepare(): Promise<void>;
  update(frame: BannerFrame): void;
  /** Appelé juste avant de dessiner la scène. */
  beforeDraw?(renderer: WebGLRenderer, camera: PerspectiveCamera): void;
  dispose(): void;
}
