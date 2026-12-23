"use client";

import type { MouseEvent, ReactNode } from "react";

interface DiscoverLinkProps {
  href: `#${string}`;
  className?: string;
  children: ReactNode;
}

/**
 * Lien d'ancre au défilement doux, pour ce clic seulement. C'est celui du
 * navigateur : le moindre geste l'arrête. Adresse, retour arrière et focus
 * suivent comme avec une ancre ordinaire, qui reste la règle en mouvement
 * réduit ou sans JavaScript.
 */
export function DiscoverLink({ href, className, children }: DiscoverLinkProps) {
  const glide = (event: MouseEvent) => {
    const target = document.getElementById(href.slice(1));
    const modified =
      event.metaKey || event.ctrlKey || event.shiftKey || event.altKey;
    if (
      !target ||
      modified ||
      !window.matchMedia("(prefers-reduced-motion: no-preference)").matches
    )
      return;

    event.preventDefault();
    if (window.location.hash !== href) window.history.pushState(null, "", href);
    target.tabIndex = -1;
    target.style.outline = "none";
    target.style.boxShadow = "none";
    target.addEventListener(
      "blur",
      () => {
        target.removeAttribute("tabindex");
        target.style.outline = "";
        target.style.boxShadow = "";
      },
      { once: true }
    );
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <a href={href} className={className} onClick={glide}>
      {children}
    </a>
  );
}
