import { MessageCircle } from "lucide-react";
import { whatsappHref } from "@/config/site";
import type { SiteLocale } from "@/i18n/locale";

const TEXT = {
  fr: { visible: "Écrire sur WhatsApp", hidden: " à Sitekept (nouvel onglet)" },
  en: { visible: "Message us on WhatsApp", hidden: " (Sitekept, new tab)" },
} as const;

/**
 * Barre WhatsApp du bas de l'écran, sur mobile seulement (masquée à partir de
 * `md`).
 *
 * Fixe, sur toute la largeur, à fond plein : la page défile derrière elle comme
 * derrière l'en-tête, aucune ligne n'est donc coupée en largeur. Sa hauteur
 * (`--whatsapp-bar`, `site.css`) est rendue en marge basse à la page, pour que
 * le bas du pied de page reste atteignable. Masquée sur la page de réservation
 * et tant qu'une fenêtre de formulaire est ouverte (`site.css`).
 */
export function WhatsAppFloat({ locale }: { locale: SiteLocale }) {
  const text = TEXT[locale];
  return (
    <div
      data-whatsapp-float
      className="whatsapp-bar fixed inset-x-0 bottom-0 z-40 flex items-center bg-night-raised px-4 pb-[env(safe-area-inset-bottom)] shadow-[0_-1px_0_rgb(255_255_255/0.12)] md:hidden"
    >
      <a
        href={whatsappHref(locale)}
        target="_blank"
        rel="noopener noreferrer"
        className="mx-auto flex min-h-12 w-full max-w-md items-center justify-center gap-2.5 rounded-full bg-electric px-5 font-bold text-white"
      >
        <MessageCircle aria-hidden="true" className="size-6 shrink-0" />
        <span>
          {text.visible}
          <span className="sr-only">{text.hidden}</span>
        </span>
      </a>
    </div>
  );
}
