"use client";

import { BOOKING_LABEL } from "../content";
import styles from "./booking-button.module.css";

/** Événement émis sur `window` : la fenêtre de rendez-vous l'écoute. */
export const BOOKING_EVENT = "rendez-vous:ouvrir";

export type BookingOrigin = "barre" | "heros" | "fin" | "bas-ecran";

export interface BookingEventDetail {
  origin: BookingOrigin;
}

interface BookingButtonProps {
  /** Emplacement du bouton, repris dans `data-booking`. */
  origin: BookingOrigin;
  variant?: "vert" | "creme";
  size?: "normal" | "compact";
}

export function BookingButton({
  origin,
  variant = "vert",
  size = "normal",
}: BookingButtonProps) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      data-booking={origin}
      className={styles.button}
      data-variant={variant}
      data-size={size}
      onClick={() =>
        window.dispatchEvent(
          new CustomEvent<BookingEventDetail>(BOOKING_EVENT, {
            detail: { origin },
          })
        )
      }
    >
      {BOOKING_LABEL}
    </button>
  );
}
