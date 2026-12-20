import { MessageCircle } from "lucide-react";
import { WhatsAppFloatGuard } from "@/components/site/whatsapp-float-guard";
import { whatsappHref } from "@/config/site";
import type { SiteLocale } from "@/i18n/locale";

const LABEL = {
  fr: "Écrire à Sitekept sur WhatsApp (nouvel onglet)",
  en: "Message Sitekept on WhatsApp (new tab)",
} as const;

/**
 * Bouton WhatsApp flottant, sur mobile seulement (masqué à partir de `md`).
 *
 * À poser dans la coquille, entre `<main>` et le pied de page. Il n'est pas en
 * `position: fixed` mais collé (`sticky`) au bas de l'écran, dans une boîte
 * sans hauteur : tant qu'on lit la page il suit le bas de l'écran, et en fin de
 * page il s'arrête au-dessus du pied de page, dans la marge basse de la
 * dernière section, sans jamais recouvrir le pied de page.
 *
 * `WhatsAppFloatGuard` l'efface le temps qu'il croise un bouton d'action de la
 * page (`data-covering`) : le bouton reste utilisable sans JavaScript.
 */
export function WhatsAppFloat({ locale }: { locale: SiteLocale }) {
  return (
    <div className="pointer-events-none sticky bottom-0 z-40 h-0 md:hidden">
      <a
        href={whatsappHref(locale)}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={LABEL[locale]}
        data-whatsapp-float
        className="pointer-events-auto absolute bottom-[calc(0.75rem+env(safe-area-inset-bottom))] right-[calc(0.75rem+env(safe-area-inset-right))] flex size-14 items-center justify-center rounded-full bg-electric text-white ring-2 ring-white/70 motion-safe:active:scale-95 data-covering:invisible motion-safe:data-covering:scale-75 data-covering:opacity-0 motion-safe:transition-[opacity,scale,visibility] motion-safe:duration-200 motion-safe:ease-settle"
      >
        <MessageCircle aria-hidden="true" className="size-7" />
      </a>
      <WhatsAppFloatGuard />
    </div>
  );
}
