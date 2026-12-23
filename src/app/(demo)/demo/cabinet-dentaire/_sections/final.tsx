import { BookingButton } from "../_components/booking-button";
import { FINAL } from "../content";
import styles from "./final.module.css";

export function Final() {
  return (
    <section
      className={styles.section}
      data-scene="final"
      aria-labelledby="titre-rendez-vous"
    >
      {/* Le vert est un calque : son opacité seule fait passer du crème au vert. */}
      <div className={styles.veil} data-final-veil aria-hidden="true" />
      {/* À l'écran en même temps que le bouton : les boutons fixes s'effacent. */}
      <div className={styles.mark} data-final-mark aria-hidden="true" />
      <div className={`stage ${styles.stage}`} data-stage>
        <div className={`${styles.copy} page-width`} data-final-copy>
          <h2 id="titre-rendez-vous" className={styles.title} data-final-title>
            <span data-final-dark>{FINAL.title}</span>
            {/* La même, en crème, exactement par-dessus. */}
            <span className={styles.light} data-final-light aria-hidden="true">
              {FINAL.title}
            </span>
          </h2>
          <div className={styles.action} data-final-action>
            <BookingButton origin="fin" variant="creme" />
          </div>
        </div>
      </div>
    </section>
  );
}
