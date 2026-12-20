import type { SiteLocale } from "@/i18n/locale";
import { cn } from "@/lib/utils";

const SCROLL_HINT = {
  fr: "Aller à la suite de la page",
  en: "Scroll to the rest of the page",
} as const;

/**
 * Flèche qui invite à défiler : au bas du premier écran à partir de `sm`, à
 * côté du bouton « Réserver un appel » sur mobile, pour tenir dans le premier
 * écran d'un iPhone SE (320 × 568). Lien d'ancre vers
 * la première section sous le héros (`#construire`) : il marche sans
 * JavaScript. Immobile si le visiteur demande moins d'animations (la classe
 * `scroll-hint-move` n'agit que sous `prefers-reduced-motion: no-preference`).
 */
export function ScrollHint({
  locale,
  className,
}: {
  locale: SiteLocale;
  className?: string;
}) {
  return (
    <a
      href="#construire"
      aria-label={SCROLL_HINT[locale]}
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-full text-mist hover:bg-night-line hover:text-white",
        className
      )}
    >
      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        className="scroll-hint-move size-6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 4v15M5.5 12.5 12 19l6.5-6.5" />
      </svg>
    </a>
  );
}
