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
 * Au clic, le bouton ouvre une fenêtre avec le formulaire court de demande de
 * rappel, l'offre déjà choisie quand `offerId` est donné. L'élément reste un
 * lien : sans JavaScript, ou avec un clic « nouvel onglet », il mène à la page
 * de réservation, qui lit l'offre et l'origine dans l'adresse :
 *   /reserver-un-appel?offre=<offerId>&origine=<cta>
 *   /en/book-a-call?offre=<offerId>&origine=<cta>
 * Les noms des paramètres (`offre`, `origine`) sont les mêmes dans les deux
 * langues ; `offre` est absent quand `offerId` n'est pas donné.
 *
 * Composant serveur : il lit les textes du formulaire et les passe au
 * composant client qui ouvre la fenêtre. Le formulaire lui-même n'est chargé
 * qu'au premier clic.
 */
import { ROUTES } from "@/config/site";
import type { OfferId } from "@/content/pricing";
import { getFormCopy } from "@/features/contact-form/form-copy";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { getMessage } from "@/lib/site-messages";
import { cn } from "@/lib/utils";
import { LeadTrigger, type LeadDialogCopy } from "./lead-trigger";

export type LeadButtonVariant = "gold" | "night" | "quiet" | "ice";

export interface LeadButtonProps {
  locale: SiteLocale;
  /** Origine du clic, en kebab-case : `service-site-internet-banniere`. */
  cta: string;
  /** Texte visible du bouton. */
  label: string;
  /**
   * Nom accessible, quand plusieurs boutons de la page portent le même texte.
   * Il commence par le texte visible : « Choisir cette offre : Maintenance Pro ».
   */
  accessibleLabel?: string;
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

const dialogCopies = new Map<SiteLocale, LeadDialogCopy>();

function getDialogCopy(locale: SiteLocale): LeadDialogCopy {
  let copy = dialogCopies.get(locale);
  if (!copy) {
    copy = {
      title: getMessage(locale, "contactForm.dialogTitle"),
      lead: getMessage(locale, "contactForm.dialogLead"),
      close: getMessage(locale, "contactForm.dialogClose"),
    };
    dialogCopies.set(locale, copy);
  }
  return copy;
}

export function LeadButton({
  locale,
  cta,
  label,
  accessibleLabel,
  offerId,
  variant = "gold",
  large = false,
  className,
}: LeadButtonProps) {
  return (
    <LeadTrigger
      href={leadHref(locale, { offerId, cta })}
      offerId={offerId}
      cta={cta}
      label={label}
      accessibleLabel={accessibleLabel}
      className={cn("btn", VARIANT_CLASS[variant], large && "btn-lg", className)}
      copy={getFormCopy(locale)}
      dialog={getDialogCopy(locale)}
    />
  );
}
