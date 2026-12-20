"use client";

import { useEffect } from "react";

/**
 * Confort, pas nécessité : quand l'adresse vise une question
 * (`/faq#delais-en-ligne`), la déplie. Sans JavaScript, l'ancre mène quand même
 * à la question, repliée, et son texte reste dans le HTML.
 */
export function FaqHashOpener() {
  useEffect(() => {
    const openTarget = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const target = id ? document.getElementById(id) : null;

      if (target instanceof HTMLDetailsElement) {
        target.open = true;
      }
    };

    openTarget();
    window.addEventListener("hashchange", openTarget);
    return () => window.removeEventListener("hashchange", openTarget);
  }, []);

  return null;
}
