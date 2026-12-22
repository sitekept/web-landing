import Link from "next/link";
import { ROUTES } from "@/config/site";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { getMessage } from "@/lib/site-messages";
import { cn } from "@/lib/utils";

/**
 * « Réserver un appel » : l'action du site, toujours en blanc plein, toujours avec
 * le même texte. `data-scene-target` marque le bouton autour duquel le fil de la
 * scène 3D viendra s'enrouler.
 */
export function BookButton({
  locale,
  large = false,
  className,
}: {
  locale: SiteLocale;
  large?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={linkLocalizer(locale)(ROUTES.book)}
      data-scene-target="reserver"
      className={cn("btn btn-primary", large && "btn-lg", className)}
    >
      {getMessage(locale, "navigation.book")}
    </Link>
  );
}
