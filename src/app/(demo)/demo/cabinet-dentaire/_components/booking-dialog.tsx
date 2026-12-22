"use client";

import { useEffect, useState } from "react";
import { BOOKING_EVENT, type BookingEventDetail } from "./booking-button";
import type { BookingWindow } from "./booking-window";

type Window = typeof BookingWindow;

let loading: Promise<Window> | undefined;

/** Un seul téléchargement ; un échec laisse la place à un nouvel essai. */
function load() {
  loading ??= import("./booking-window").then(
    (module) => module.BookingWindow,
    (error) => {
      loading = undefined;
      throw error;
    }
  );
  return loading;
}

const preload = () => void load().catch(() => undefined);

/**
 * Écoute les boutons « Prendre rendez-vous ». La fenêtre se télécharge à part,
 * une fois la page au calme ou dès qu'on approche d'un bouton ; elle est montée
 * à l'ouverture et démontée à la fermeture, donc repart toujours de zéro.
 */
export function BookingDialog() {
  const [Content, setContent] = useState<Window>();
  const [opening, setOpening] = useState<BookingEventDetail>();

  useEffect(() => {
    let mounted = true;
    const onOpen = (event: Event) => {
      const { detail } = event as CustomEvent<BookingEventDetail>;
      load().then(
        (component) => {
          if (!mounted) return;
          setContent(() => component);
          setOpening(detail);
        },
        () => undefined
      );
    };
    const onApproach = ({ target }: Event) => {
      if (target instanceof Element && target.closest("[data-booking]"))
        preload();
    };
    const approaches = ["pointerover", "pointerdown", "focusin"];

    let timer = 0;
    const onLoad = () => {
      timer = window.setTimeout(preload, 2500);
    };
    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });

    window.addEventListener(BOOKING_EVENT, onOpen);
    approaches.forEach((name) =>
      document.addEventListener(name, onApproach, { passive: true })
    );
    return () => {
      mounted = false;
      window.clearTimeout(timer);
      window.removeEventListener("load", onLoad);
      window.removeEventListener(BOOKING_EVENT, onOpen);
      approaches.forEach((name) =>
        document.removeEventListener(name, onApproach)
      );
    };
  }, []);

  if (!Content || !opening) return null;
  return (
    <Content origin={opening.origin} onClosed={() => setOpening(undefined)} />
  );
}
