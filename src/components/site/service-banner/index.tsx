import type { ServiceBannerKind } from "@/content/services";
import type { SiteLocale } from "@/i18n/locale";
import { cn } from "@/lib/utils";
import { BANNER_ALT, BANNER_ILLUSTRATIONS } from "./illustrations";
import { ServiceBanner3dSlot } from "./service-banner-3d-slot";

export type { ServiceBannerKind };

/**
 * Bannière d'une page service.
 *
 * Composant serveur : il rend tout de suite un dessin vectoriel fixe, dans un
 * cadre dont les proportions sont réservées (4:3), donc sans aucun décalage de
 * mise en page. C'est l'image de secours, celle que voient les robots, les
 * visiteurs sans JavaScript, ceux qui demandent moins d'animations ou
 * économisent leurs données.
 *
 * La scène 3D viendra se poser par-dessus, dans le même cadre : voir
 * `service-banner-3d-slot.tsx` (quand la charger) et `service-banner-3d.tsx`
 * (où la brancher).
 */
export function ServiceBanner({
  kind,
  locale,
  className,
}: {
  kind: ServiceBannerKind;
  locale: SiteLocale;
  className?: string;
}) {
  const Illustration = BANNER_ILLUSTRATIONS[kind];

  return (
    <div
      data-service-banner={kind}
      className={cn(
        "relative aspect-[4/3] w-full overflow-hidden rounded-panel bg-night-raised",
        className
      )}
    >
      <Illustration label={BANNER_ALT[kind][locale]} />
      <ServiceBanner3dSlot kind={kind} />
    </div>
  );
}
