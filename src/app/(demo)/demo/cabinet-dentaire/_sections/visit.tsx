import { PhotoImage } from "../_components/photo-image";
import { Words } from "../_components/words";
import { VISIT } from "../content";
import { PHOTOS } from "../photos";
import styles from "./visit.module.css";

const STEP_PHOTOS = [PHOTOS.step1, PHOTOS.step2, PHOTOS.step3, PHOTOS.step4];

export function Visit() {
  return (
    <section
      id="premiere-visite"
      className={styles.section}
      data-scene="visit"
      aria-labelledby="titre-visite"
    >
      <div className={`stage ${styles.stage}`} data-stage>
        <h2 id="titre-visite" className={styles.title} data-visit-title>
          {VISIT.title}
        </h2>
        {/* Trait de progression : n'a de sens que dans la scène fixe. */}
        <div className={styles.progress} data-progress aria-hidden="true">
          <span className={styles.bar} data-progress-bar />
        </div>
        <ol className={styles.steps} data-steps>
          {VISIT.steps.map((step, index) => (
            <li key={step.title} className={styles.step} data-step={index + 1}>
              <div className={styles.photo} data-step-photo>
                <PhotoImage
                  photo={STEP_PHOTOS[index]}
                  sizes="(max-width: 56.24rem) 100vw, 55vw"
                />
              </div>
              <div className={styles.copy} data-step-copy>
                <span className={styles.number} aria-hidden="true">
                  {index + 1}
                </span>
                <h3 className={styles.stepTitle}>
                  <Words text={step.title} />
                </h3>
                <p className={styles.text}>
                  <Words text={step.text} />
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
