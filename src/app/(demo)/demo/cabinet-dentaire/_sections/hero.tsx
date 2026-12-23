import { Fragment } from "react";
import { BookingButton } from "../_components/booking-button";
import { DiscoverLink } from "../_components/discover-link";
import { Mark } from "../_components/mark";
import { FirstPhoto } from "../_components/photo-image";
import { CABINET, HERO } from "../content";
import { PHOTOS } from "../photos";
import styles from "./hero.module.css";

export function Hero() {
  return (
    <section
      className={styles.section}
      data-scene="hero"
      aria-labelledby="titre-accueil"
    >
      {/* Hors de l'étage : le nom part avec la page, l'étage reste. */}
      <p className={styles.name} data-bar-name>
        <Mark className={styles.mark} />
        <span>{CABINET.name}</span>
      </p>
      <div className={`stage ${styles.stage}`} data-stage>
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
            <DiscoverLink href="#premiere-visite" className={styles.discover}>
              {HERO.discover}
            </DiscoverLink>
          </div>
        </div>
        <div className={styles.photo} data-hero-photo>
          {/* Le cadre s'ouvrira à tout l'écran : taille de la photo à ce moment. */}
          <div className={styles.layer} data-hero-layer>
            <FirstPhoto
              photo={PHOTOS.hero}
              sizes="100vw"
              other={{
                photo: PHOTOS.heroTall,
                sizes: "80vh",
                media: "(max-width: 56.24rem)",
              }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
