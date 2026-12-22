import { PhotoImage } from "../_components/photo-image";
import { CARE } from "../content";
import { PHOTOS } from "../photos";
import styles from "./care.module.css";

const CARD_PHOTOS = [PHOTOS.care1, PHOTOS.care2, PHOTOS.care3, PHOTOS.care4];

export function Care() {
  return (
    <section
      id="soins"
      className={`${styles.section} page-width`}
      data-scene="care"
      aria-labelledby="titre-soins"
    >
      <h2 id="titre-soins">{CARE.title}</h2>
      <ul className={styles.cards}>
        {CARE.cards.map((card, index) => (
          <li key={card.title} className={styles.card} data-card={index + 1}>
            <div className={styles.photo} data-card-photo>
              <PhotoImage
                photo={CARD_PHOTOS[index]}
                sizes="(max-width: 39.99rem) 80vw, (max-width: 56.24rem) 45vw, (max-width: 92rem) 23vw, 20rem"
              />
            </div>
            <h3 className={styles.title}>{card.title}</h3>
            <p className={styles.text}>{card.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
