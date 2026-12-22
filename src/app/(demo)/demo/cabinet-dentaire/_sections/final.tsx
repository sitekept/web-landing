import { BookingButton } from "../_components/booking-button";
import { FINAL } from "../content";
import styles from "./final.module.css";

export function Final() {
  return (
    <section data-scene="final" aria-labelledby="titre-rendez-vous">
      <div className={`stage ${styles.stage}`} data-stage>
        {/* Le vert est un calque : son opacité seule fait passer du crème au vert. */}
        <div className={styles.veil} data-final-veil aria-hidden="true" />
        <div className={`${styles.copy} page-width`} data-final-copy>
          <h2 id="titre-rendez-vous" className={styles.title} data-final-title>
            {FINAL.title}
          </h2>
          <div data-final-action>
            <BookingButton origin="fin" variant="creme" />
          </div>
        </div>
      </div>
    </section>
  );
}
