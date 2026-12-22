import { CABINET, INFO } from "../content";
import styles from "./info.module.css";

export function Info() {
  const { hours, access, payment, prices } = INFO;

  return (
    <section
      id="infos"
      className={`${styles.section} page-width`}
      data-scene="info"
      aria-labelledby="titre-infos"
    >
      <h2 id="titre-infos" className={styles.title}>
        {INFO.title}
      </h2>
      <div className={styles.topics}>
        <div className={styles.topic}>
          <h3>{hours.title}</h3>
          <dl className={styles.rows}>
            {hours.rows.map((row) => (
              <div key={row.days}>
                <dt>{row.days}</dt>
                <dd>{row.time}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className={styles.topic}>
          <h3>{access.title}</h3>
          <div className={styles.lines}>
            <address>
              {CABINET.street}
              <br />
              {CABINET.city}
            </address>
            <p className={styles.arrivals}>
              {access.lines.map((line) => (
                <span key={line}>{line} </span>
              ))}
            </p>
            {/* Numéro fictif : affiché, sans lien d'appel. */}
            <p>
              {access.phoneLabel}{" "}
              <span className={styles.phone}>{CABINET.phone}</span>
            </p>
          </div>
        </div>
        <div className={styles.topic}>
          <h3>{payment.title}</h3>
          <div className={styles.lines}>
            {payment.lines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>
        </div>
        <div className={styles.topic}>
          <h3>{prices.title}</h3>
          <dl className={styles.rows}>
            {prices.rows.map((row) => (
              <div key={row.name}>
                <dt>{row.name}</dt>
                <dd>
                  <span className={styles.tag}>{prices.tag}</span> {row.price}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
