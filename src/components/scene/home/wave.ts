import { BLAST } from "./timeline";
import { clamp01 } from "./track";
import type { Orientation } from "./types";

/**
 * L'onde de choc, en temps réel. Un geste rapide ne peut pas la sauter : passer
 * le seuil la déclenche, et elle joue jusqu'au bout. Repasser le seuil en
 * remontant la rembobine. Au repos, elle vaut 0 avant le seuil et `lasts` après :
 * l'image ne dépend alors que du défilement.
 */
export const WAVE = {
  /** Durée, en secondes. */
  lasts: 1.2,
  /** Temps mis par le front pour traverser l'image. */
  travel: 0.78,
  /** Durée du retour, quand on remonte. */
  rewind: 0.5,
} as const;

/** Rayon atteint par le front : au-delà du coin le plus loin de l'image. */
export const REACH: Record<Orientation, number> = { landscape: 6.6, portrait: 5.4 };

const BRAKE = 1.6;

export interface Wave {
  /** Avance l'onde, et rend le temps écoulé depuis son départ. */
  update(at: number, now: number): number;
  /** Fige l'onde à un instant, pour les captures ; `null` : en direct. */
  freeze(seconds: number | null): void;
}

export function createWave(): Wave {
  let seconds: number | null = null;
  let frozen: number | null = null;
  let last = 0;
  return {
    update(at, now) {
      if (frozen !== null) return frozen;
      const past = at >= BLAST.at;
      // Page ouverte plus bas : l'onde a déjà eu lieu.
      seconds ??= past ? WAVE.lasts : 0;
      // Une image en retard ne doit pas faire sauter un morceau de l'onde.
      const step = Math.min((now - last) / 1000, 0.05);
      last = now;
      seconds += past ? step : (-step * WAVE.lasts) / WAVE.rewind;
      seconds = Math.min(Math.max(seconds, 0), WAVE.lasts);
      return seconds;
    },
    freeze(value) {
      frozen = value;
    },
  };
}

/** Rayon du front : il part très vite, et ralentit à peine. */
export const radiusAt = (wave: number, reach: number) =>
  reach * (1 - (1 - clamp01(wave / WAVE.travel)) ** BRAKE);

/** Secondes écoulées depuis que le front a touché un objet. Négatif : pas encore. */
export const sinceHit = (wave: number, distance: number, reach: number) =>
  wave - WAVE.travel * (1 - (1 - clamp01(distance / reach)) ** (1 / BRAKE));

/** L'objet s'allume au passage du front. */
export const litBy = (since: number) => clamp01(since / 0.07);

/** Poussée reçue : l'objet recule, revient, dépasse un peu, se pose. */
export function kickOf(since: number): number {
  if (since <= 0) return 0;
  return 2.05 * Math.exp(-5.2 * since) * Math.sin(8.5 * since) * (1 - clamp01((since - 0.6) / 0.3));
}
