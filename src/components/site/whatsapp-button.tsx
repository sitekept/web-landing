import { MessageCircle } from "lucide-react";
import { whatsappHref } from "@/config/site";
import type { SiteLocale } from "@/i18n/locale";
import { cn } from "@/lib/utils";

const LABEL = {
  fr: { text: "Écrire sur WhatsApp", newTab: "(nouvel onglet)" },
  en: { text: "Message us on WhatsApp", newTab: "(new tab)" },
} as const;

/**
 * Bouton WhatsApp des blocs d'appel. Secondaire : le blanc plein est réservé à
 * « Réserver un appel ».
 */
export function WhatsAppButton({
  locale,
  large = false,
  className,
}: {
  locale: SiteLocale;
  large?: boolean;
  className?: string;
}) {
  return (
    <a
      href={whatsappHref(locale)}
      target="_blank"
      rel="noopener noreferrer"
      className={cn("btn btn-secondary", large && "btn-lg", className)}
    >
      <MessageCircle aria-hidden="true" className="size-[1.2em] shrink-0" />
      {LABEL[locale].text}
      <span className="sr-only"> {LABEL[locale].newTab}</span>
    </a>
  );
}
