import { Fragment } from "react";
import { BookingButton } from "../_components/booking-button";
import { Mark } from "../_components/mark";
import { PhotoImage } from "../_components/photo-image";
import { CABINET, HERO } from "../content";
import { PHOTOS } from "../photos";
import styles from "./hero.module.css";

export function Hero() {
  return (
    <section data-scene="hero" aria-labelledby="titre-accueil">
      <div className={`stage ${styles.stage}`} data-stage>
        <p className={styles.name} data-bar-name>
          <Mark className={styles.mark} />
          <span>{CABINET.name}</span>
        </p>
        <div className={styles.copy} data-hero-copy>
          <h1 id="titre-accueil" className={styles.title}>
            {HERO.titleLines.map((line, index) => (
              <Fragment key={line}>
                {index > 0 ? " " : null}
                <span className={styles.line}>
                  <span>{line}</span>
                </span>
              </Fragment>
            ))}
          </h1>
          <p className={styles.lead}>{HERO.lead}</p>
          <div className={styles.actions}>
            <BookingButton origin="heros" />
            <a href="#premiere-visite" className={styles.discover}>
              {HERO.discover}
            </a>
          </div>
        </div>
        <div className={styles.photo} data-hero-photo>
          {/* Le cadre s'ouvrira à tout l'écran : largeur utile de l'étage. */}
          <PhotoImage
            photo={PHOTOS.hero}
            sizes="(max-width: 56.24rem) 150vw, 100vw"
            priority
          />
        </div>
      </div>
    </section>
  );
}
