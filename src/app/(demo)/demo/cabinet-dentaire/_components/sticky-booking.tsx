"use client";

import { BookingButton } from "./booking-button";
import styles from "./sticky-booking.module.css";
import { useBookingVisibility } from "./use-booking-visibility";

/** Mobile : le bouton reste en bas de l'écran, du héros au bouton de fin. */
export function StickyBooking() {
  const { pastHero, atEnd } = useBookingVisibility();
  const shown = pastHero && !atEnd;

  return (
    <div className={styles.bar} data-shown={shown} inert={!shown}>
      <BookingButton origin="bas-ecran" />
    </div>
  );
}
