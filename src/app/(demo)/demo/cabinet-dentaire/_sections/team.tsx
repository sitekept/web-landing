import { PhotoImage } from "../_components/photo-image";
import { TEAM } from "../content";
import { PHOTOS } from "../photos";
import styles from "./team.module.css";

const PORTRAITS = [PHOTOS.portrait1, PHOTOS.portrait2, PHOTOS.portrait3];

/**
 * Chaque photo est dans un cadre qui la coupe (`data-curtain`), sur un calque
 * à part (`data-curtain-image`) : l'un s'ouvre, l'autre peut glisser.
 */
export function Team() {
  return (
    <section
      id="equipe"
      className={`${styles.section} page-width`}
      data-scene="team"
      aria-labelledby="titre-equipe"
    >
      <h2 id="titre-equipe" className={styles.title}>
        {TEAM.title}
      </h2>
      <div className={`${styles.photo} ${styles.place1}`} data-curtain="lieu-1">
        <div className={styles.image} data-curtain-image>
          <PhotoImage
            photo={PHOTOS.place1}
            sizes="(max-width: 56.24rem) 100vw, (max-width: 92rem) 62vw, 56rem"
          />
        </div>
      </div>
      <ul className={styles.members}>
        {TEAM.members.map((member, index) => (
          <li key={member.name} className={styles.member}>
            <div
              className={`${styles.photo} ${styles.portrait}`}
              data-curtain={`portrait-${index + 1}`}
            >
              <div className={styles.image} data-curtain-image>
                <PhotoImage
                  photo={PORTRAITS[index]}
                  sizes="(max-width: 39.99rem) 75vw, (max-width: 56.24rem) 31vw, (max-width: 92rem) 20vw, 18rem"
                />
              </div>
            </div>
            <h3 className={styles.name}>{member.name}</h3>
            <p className={styles.role}>{member.role}</p>
          </li>
        ))}
      </ul>
      <div className={`${styles.photo} ${styles.place2}`} data-curtain="lieu-2">
        <div className={styles.image} data-curtain-image>
          <PhotoImage
            photo={PHOTOS.place2}
            sizes="(max-width: 56.24rem) 85vw, (max-width: 92rem) 31vw, 27rem"
          />
        </div>
      </div>
    </section>
  );
}
