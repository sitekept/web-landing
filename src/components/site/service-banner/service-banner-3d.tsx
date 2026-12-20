"use client";

import type { ServiceBannerKind } from "@/content/services";

export interface ServiceBanner3dProps {
  /** Modèle à afficher : `laptop`, `panels`, `sphere` ou `phone`. */
  kind: ServiceBannerKind;
  /** Version légère pour mobile : moins de polygones, pas d'ombres, dpr 1. */
  lite: boolean;
}

/**
 * LA SCÈNE 3D DE LA BANNIÈRE IRA ICI. Rien n'y est dessiné pour l'instant.
 *
 * Ce fichier est chargé à part par `service-banner-3d-slot.tsx` (`dynamic`,
 * navigateur seulement, navigateur au repos, `NEXT_PUBLIC_SCENE=on`) : tant
 * qu'il rend `null` et n'importe rien, aucun JavaScript 3D n'est téléchargé.
 *
 * Pour brancher la scène :
 *  - importer `three` ICI seulement (jamais dans `index.tsx` ni dans le slot) ;
 *  - rendre un élément `absolute inset-0` : le cadre 4:3 et le dessin de
 *    secours sont déjà posés par `ServiceBanner`, la scène se place par-dessus
 *    sans déplacer la page ;
 *  - choisir le modèle avec `kind`, alléger avec `lite` ;
 *  - marquer le canvas `aria-hidden="true"` : le texte alternatif est porté par
 *    le dessin de secours, qui reste dans le HTML.
 *
 *   export default function ServiceBanner3d({ kind, lite }: ServiceBanner3dProps) {
 *     return (
 *       <div aria-hidden="true" className="absolute inset-0">
 *         <Canvas dpr={lite ? 1 : [1, 1.5]} frameloop="demand">…</Canvas>
 *       </div>
 *     );
 *   }
 */
export default function ServiceBanner3d(props: ServiceBanner3dProps) {
  void props;
  return null;
}
