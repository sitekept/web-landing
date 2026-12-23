"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { BOOKING } from "../content";
import type { BookingOrigin } from "./booking-button";
import buttonStyles from "./booking-button.module.css";
import { closeAndRestoreFocus } from "./booking-focus";
import { nextOpenDays } from "./booking-slots";
import styles from "./booking-window.module.css";

const STEPS = 3;
const TITLE_ID = "titre-fenetre-rendez-vous";
const PROGRESS_ID = "etape-fenetre-rendez-vous";
/** Garde-fou : la fenêtre se ferme même si une transition ne finit pas. */
const LONGEST_EXIT = 400;
/** Durée, en ms, pendant laquelle un écran neuf ignore le pointeur. */
const SETTLE = 350;

const TITLES = [
  BOOKING.reason.title,
  BOOKING.slot.title,
  BOOKING.summary.title,
];

/**
 * Bloque le défilement de la page (règle dans `demo.css`). Une barre de
 * défilement classique disparaît alors : sa largeur est rendue en marge, avant
 * tout affichage, et rien ne se décale.
 */
function lockPage() {
  const root = document.documentElement;
  const widthOf = () => document.body.getBoundingClientRect().width;
  const width = widthOf();
  root.setAttribute("data-page-locked", "");
  const bar = widthOf() - width;
  if (bar > 0) root.style.paddingRight = `${bar}px`;
  return () => {
    root.removeAttribute("data-page-locked");
    root.style.paddingRight = "";
  };
}

interface BookingWindowProps {
  origin: BookingOrigin;
  onClosed: () => void;
}

export function BookingWindow({ origin, onClosed }: BookingWindowProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const scrollerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const closing = useRef(false);
  const closed = useRef(false);
  const pressedOutside = useRef(false);
  const shownAt = useRef(0);

  const [days] = useState(() => nextOpenDays(3));
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState<"avant" | "arriere">();
  const [reason, setReason] = useState<string>();
  const [slot, setSlot] = useState<string>();

  const done = step > STEPS;

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const unlock = lockPage();
    if (!dialog.open) dialog.showModal();
    // Lecture qui fixe l'état de départ : la transition d'entrée part de là.
    void dialog.offsetWidth;
    dialog.setAttribute("data-shown", "");
    return unlock;
  }, []);

  useLayoutEffect(() => {
    shownAt.current = performance.now();
  }, [step]);

  // Le titre reçoit le focus : le lecteur d'écran lit la nouvelle étape.
  useEffect(() => {
    scrollerRef.current?.scrollTo(0, 0);
    titleRef.current?.focus({ preventScroll: true });
  }, [step]);

  const finish = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || closed.current) return;
    closed.current = true;
    closeAndRestoreFocus(dialog, origin);
    onClosed();
  }, [origin, onClosed]);

  const close = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog || closing.current) return;
    closing.current = true;
    dialog.removeAttribute("data-shown");
    const exit = dialog
      .getAnimations({ subtree: true })
      .map((animation) => animation.finished);
    void Promise.race([
      Promise.allSettled(exit),
      new Promise((resolve) => window.setTimeout(resolve, LONGEST_EXIT)),
    ]).then(finish);
  }, [finish]);

  const goTo = (next: number) => {
    if (closing.current) return;
    setDirection(next > step ? "avant" : "arriere");
    setStep(next);
  };

  /**
   * Le second temps d'un double-clic ou d'un double toucher ne vaut pas pour
   * l'écran qui vient d'arriver. Au clavier (`detail` à 0), rien n'attend.
   */
  const isStray = ({ detail }: MouseEvent) =>
    detail > 1 ||
    (detail === 1 && performance.now() - shownAt.current < SETTLE);
  const once = (action: () => void) => (event: MouseEvent) => {
    if (!isStray(event)) action();
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={TITLE_ID}
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
      // Fermeture imposée par le navigateur (Échap répété, geste retour).
      onClose={finish}
      onPointerDown={(event) => {
        pressedOutside.current = event.target === scrimOf(event.currentTarget);
      }}
      onClick={(event) => {
        const outside = event.target === scrimOf(event.currentTarget);
        if (outside && pressedOutside.current && !isStray(event)) close();
      }}
    >
      <div className={styles.scrim} data-scrim />
      <div className={styles.sheet} data-done={done}>
        <div className={styles.veil} aria-hidden="true" />
        {/* Caché à la fin, il garde sa place : rien ne remonte. */}
        <div className={styles.header} data-hidden={done}>
          <p id={PROGRESS_ID} className={styles.progress}>
            {BOOKING.progress(Math.min(step, STEPS), STEPS)}
          </p>
          <button
            type="button"
            className={styles.close}
            aria-label={BOOKING.close}
            onClick={once(close)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5.5 5.5l13 13M18.5 5.5l-13 13" />
            </svg>
          </button>
          <div className={styles.track} aria-hidden="true">
            <div
              style={{ transform: `scaleX(${Math.min(step / STEPS, 1)})` }}
            />
          </div>
        </div>
        <div ref={scrollerRef} className={styles.scroller}>
          <div key={step} className={styles.step} data-direction={direction}>
            <h2
              ref={titleRef}
              id={TITLE_ID}
              className={styles.title}
              tabIndex={-1}
              aria-describedby={done ? undefined : PROGRESS_ID}
            >
              {done ? <EndSentence /> : TITLES[step - 1]}
            </h2>

            {step === 1 && (
              <>
                <ul className={styles.reasons}>
                  {BOOKING.reason.choices.map((choice) => (
                    <li key={choice}>
                      <button
                        type="button"
                        className={styles.reason}
                        data-chosen={choice === reason}
                        onClick={once(() => {
                          setReason(choice);
                          goTo(2);
                        })}
                      >
                        {choice}
                        {choice === reason && <Chosen />}
                      </button>
                    </li>
                  ))}
                </ul>
                <p className={styles.note}>{BOOKING.reason.note}</p>
              </>
            )}

            {step === 2 && (
              <ul className={styles.days}>
                {days.map(({ label, times }, index) => (
                  <li key={label}>
                    <h3 id={`jour-${index}`} className={styles.day}>
                      {label}
                    </h3>
                    <ul
                      className={styles.times}
                      aria-labelledby={`jour-${index}`}
                    >
                      {times.map((time) => {
                        const value = `${label} ${BOOKING.slot.at}\u00a0${time}`;
                        return (
                          <li key={time}>
                            <button
                              type="button"
                              className={styles.time}
                              data-chosen={value === slot}
                              onClick={once(() => {
                                setSlot(value);
                                goTo(3);
                              })}
                            >
                              {time}
                              {value === slot && <Chosen />}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                ))}
              </ul>
            )}

            {step === 3 && (
              <dl className={styles.summary}>
                <div>
                  <dt>{BOOKING.summary.reason}</dt>
                  <dd>{reason}</dd>
                </div>
                <div>
                  <dt>{BOOKING.summary.slot}</dt>
                  <dd>{slot}</dd>
                </div>
              </dl>
            )}

            {step > 1 && (
              <div className={styles.actions}>
                {!done && (
                  <button
                    type="button"
                    className={styles.back}
                    onClick={once(() => goTo(step - 1))}
                  >
                    {BOOKING.back}
                  </button>
                )}
                {step === 3 && (
                  <button
                    type="button"
                    className={buttonStyles.button}
                    onClick={once(() => goTo(4))}
                  >
                    {BOOKING.confirm}
                  </button>
                )}
                {done && (
                  <button
                    type="button"
                    className={buttonStyles.button}
                    data-variant="creme"
                    onClick={once(close)}
                  >
                    {BOOKING.close}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </dialog>
  );
}

const scrimOf = (dialog: HTMLElement) => dialog.querySelector("[data-scrim]");

/** De retour en arrière, le choix déjà fait se voit et s'entend. */
function Chosen() {
  return <span className="sr-text">, {BOOKING.chosen}</span>;
}

/** « rendez-vous » ne se coupe pas en fin de ligne. */
function EndSentence() {
  const [before, after] = BOOKING.end.split("rendez-vous");
  return (
    <>
      {before}
      <span className={styles.whole}>rendez-vous</span>
      {after}
    </>
  );
}
