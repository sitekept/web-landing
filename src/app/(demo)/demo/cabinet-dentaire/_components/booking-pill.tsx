"use client";

import { BookingButton } from "./booking-button";
import styles from "./booking-pill.module.css";
import { useBookingVisibility } from "./use-booking-visibility";

/**
 * Bouton de la barre du haut. Sur ordinateur il reste en haut à droite pendant
 * toute la page ; sur mobile il défile avec le héros. Sa boîte n'a pas de
 * hauteur : il ne décale rien. Il s'efface quand le bouton de fin est là.
 */
export function BookingPill() {
  const { atEnd } = useBookingVisibility();

  return (
    <header
      className={`${styles.pill} page-width`}
      data-bar-booking
      data-shown={!atEnd}
      inert={atEnd}
    >
      <BookingButton origin="barre" size="compact" />
    </header>
  );
}
