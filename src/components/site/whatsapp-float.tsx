"use client";

import { useEffect, useRef } from "react";
import { WhatsappGlyph } from "@/components/site/whatsapp-glyph";
import { WHATSAPP_CHAT_HREF } from "@/config/site";
import type { SiteLocale } from "@/i18n/locale";

const LABEL = {
  fr: "Écrire sur WhatsApp à Sitekept (nouvel onglet)",
  en: "Message us on WhatsApp (Sitekept, new tab)",
} as const;

/** Ce que le bouton ne doit jamais recouvrir. */
const CONTROLS =
  "a[href], button, input:not([type=hidden]), select, textarea, summary, label, [role=button], [role=option], [data-cookie-banner]";

/** Fenêtre ouverte : formulaire, ou menu mobile de l'en-tête. */
const WINDOWS =
  'dialog[open], [role=dialog], [aria-modal="true"], [aria-controls="menu-mobile"][aria-expanded="true"]';

/** Champ de saisie : sur mobile, son clavier prend le bas de l'écran. */
const FIELDS =
  "input:not([type=button], [type=submit], [type=checkbox], [type=radio]), textarea, select, [contenteditable=true]";

/** Air autour du bouton : il s'efface un peu avant de toucher. */
const MARGIN = 8;

/** Il ne revient qu'une fois la place restée libre : pas de clignotement. */
const RETURN_DELAY = 250;

/** Vrai tant que le bouton ne doit pas être là. */
function mustHide(button: HTMLElement): boolean {
  if (document.querySelector(WINDOWS)) return true;
  if (
    document.activeElement?.matches(FIELDS) &&
    window.matchMedia("(width < 48rem), (pointer: coarse)").matches
  )
    return true;

  const box = button.getBoundingClientRect();
  const top = box.top - MARGIN;
  const right = box.right + MARGIN;
  const bottom = box.bottom + MARGIN;
  const left = box.left - MARGIN;
  const touches = (rect: DOMRect) =>
    rect.width > 0 &&
    rect.height > 0 &&
    rect.left < right &&
    rect.right > left &&
    rect.top < bottom &&
    rect.bottom > top;

  for (const control of document.querySelectorAll<HTMLElement>(CONTROLS)) {
    if (control === button || !touches(control.getBoundingClientRect())) continue;
    // Un lien sur deux lignes : chaque ligne compte, pas le vide entre elles.
    if (![...control.getClientRects()].some(touches)) continue;
    const seen =
      control.checkVisibility?.({
        opacityProperty: true,
        visibilityProperty: true,
      }) ?? true;
    if (seen) return true;
  }
  return false;
}

/**
 * Bouton WhatsApp rond, en bas à droite de toutes les pages.
 *
 * Il s'efface, et ne reçoit plus ni clic ni focus, tant qu'il recouvrirait un
 * lien, un bouton ou un champ, qu'une fenêtre est ouverte, ou qu'un champ a le
 * focus sur mobile. La mesure n'a lieu qu'après un changement (défilement,
 * taille, contenu, focus), une fois par image au plus. Sans JavaScript, il
 * reste visible.
 */
export function WhatsAppFloat({ locale }: { locale: SiteLocale }) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const button = ref.current;
    if (!button) return;
    let frame = 0;
    let timer = 0;

    const mask = (masked: boolean) => {
      button.toggleAttribute("data-masked", masked);
      button.inert = masked;
    };
    const check = () => {
      frame = 0;
      if (mustHide(button)) {
        window.clearTimeout(timer);
        timer = 0;
        mask(true);
      } else if (button.inert && !timer) {
        timer = window.setTimeout(() => {
          timer = 0;
          mask(mustHide(button));
        }, RETURN_DELAY);
      }
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(check);
    };

    // En capture : les zones qui défilent dans la page, et les images chargées.
    const events = [
      "scroll",
      "load",
      "focusin",
      "focusout",
      "transitionend",
      "animationend",
    ] as const;
    for (const type of events)
      document.addEventListener(type, schedule, { capture: true, passive: true });
    window.addEventListener("resize", schedule);
    const resized = new ResizeObserver(schedule);
    resized.observe(document.body);
    // Pas `style` : les animations l'écrivent à chaque image.
    const changed = new MutationObserver(schedule);
    changed.observe(document.body, {
      subtree: true,
      childList: true,
      attributeFilter: ["class", "open", "hidden", "aria-expanded"],
    });
    schedule();

    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      for (const type of events)
        document.removeEventListener(type, schedule, { capture: true });
      window.removeEventListener("resize", schedule);
      resized.disconnect();
      changed.disconnect();
    };
  }, []);

  return (
    <a
      ref={ref}
      href={WHATSAPP_CHAT_HREF}
      target="_blank"
      rel="noopener noreferrer"
      data-whatsapp-float
      className="whatsapp-float"
    >
      <WhatsappGlyph className="size-8" />
      <span className="sr-only">{LABEL[locale]}</span>
    </a>
  );
}
