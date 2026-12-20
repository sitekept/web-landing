import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * `cn()` connaît les tokens du site commercial déclarés dans
 * `src/styles/site-tokens.css`. Sans cela, tailwind-merge ne sait pas que
 * `text-title` est une taille (et non une couleur) : il écraserait une classe
 * de couleur par une classe de taille et inversement.
 *
 * Chaque liste reprend les noms du thème ; en ajouter un là-bas demande de
 * l'ajouter ici. Les classes Tailwind standard gardent leur comportement.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ["body", "lead", "title-sm", "title", "hero", "giant"],
      radius: ["panel", "inset"],
      spacing: ["section"],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
