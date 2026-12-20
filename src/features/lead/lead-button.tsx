/**
 * LeadButton : bouton d'offre réutilisable.
 *
 * INTERFACE (stable : les pages écrivent contre elle, ne pas la casser)
 *
 *   <LeadButton
 *     locale="fr"                 // langue de la page
 *     cta="tarifs-carte-site"     // origine : où se trouve le bouton (kebab-case)
 *     label="Demander ce site"    // texte visible du bouton
 *     offerId="site"              // facultatif : `OfferId` de src/content/pricing.ts
 *     variant="gold"              // facultatif : "gold" (défaut) | "night" | "quiet" | "ice"
 *     large                       // facultatif : grande taille
 *     className="mt-6"            // facultatif
 *   />
 *
 * AUJOURD'HUI : un simple lien vers la page de prise d'appel, avec l'offre et
 * l'origine en paramètres :
 *   /reserver-un-appel?offre=<offerId>&origine=<cta>
 *   /en/book-a-call?offre=<offerId>&origine=<cta>
 * Les noms des paramètres (`offre`, `origine`) sont les mêmes dans les deux
 * langues ; `offre` est absent quand `offerId` n'est pas donné.
 *
 * DEMAIN : ce bouton ouvrira une fenêtre de formulaire. Les props ne changeront
 * pas ; le lien restera le repli sans JavaScript. `data-lead-offer` et
 * `data-lead-cta` sont déjà posés sur l'élément pour le suivi.
 *
 * Composant serveur, sans état.
 */
import Link from "next/link";
import { ROUTES } from "@/config/site";
import type { OfferId } from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { cn } from "@/lib/utils";

export type LeadButtonVariant = "gold" | "night" | "quiet" | "ice";

export interface LeadButtonProps {
  locale: SiteLocale;
  /** Origine du clic, en kebab-case : `service-site-internet-banniere`. */
  cta: string;
  /** Texte visible du bouton. */
  label: string;
  /** Offre visée, quand le bouton en concerne une. */
  offerId?: OfferId;
  variant?: LeadButtonVariant;
  large?: boolean;
  className?: string;
}

const VARIANT_CLASS: Record<LeadButtonVariant, string> = {
  gold: "btn-gold",
  night: "btn-night",
  quiet: "btn-quiet",
  ice: "btn-ice",
};

/** Adresse de prise d'appel pour une offre et une origine données. */
export function leadHref(
  locale: SiteLocale,
  { offerId, cta }: { offerId?: OfferId; cta: string }
): string {
  const params = new URLSearchParams();
  if (offerId) params.set("offre", offerId);
  params.set("origine", cta);

  return `${linkLocalizer(locale)(ROUTES.book)}?${params.toString()}`;
}

export function LeadButton({
  locale,
  cta,
  label,
  offerId,
  variant = "gold",
  large = false,
  className,
}: LeadButtonProps) {
  return (
    <Link
      href={leadHref(locale, { offerId, cta })}
      data-lead-offer={offerId}
      data-lead-cta={cta}
      className={cn("btn", VARIANT_CLASS[variant], large && "btn-lg", className)}
    >
      {label}
    </Link>
  );
}
