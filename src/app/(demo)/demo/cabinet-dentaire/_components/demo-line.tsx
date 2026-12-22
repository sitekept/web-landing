import { DEMO_LINE, OFFER_PATH } from "../content";
import styles from "./demo-line.module.css";

/** Seul endroit où la page dit qu'elle est une démo, et de qui. */
export function DemoLine() {
  return (
    <aside
      className={`${styles.line} page-width`}
      aria-label="À propos de cette démo"
    >
      <p>{DEMO_LINE.text}</p>
      {/* Lien simple : l'offre a un autre layout racine, la page se recharge. */}
      <a href={OFFER_PATH} className={styles.link}>
        {DEMO_LINE.link}
      </a>
    </aside>
  );
}
