import type { ServiceBannerKind } from "@/content/services";

/** `wide` : à partir de 48rem de large. `compact` : téléphone. */
export type BannerFormat = "wide" | "compact";

/** Le même seuil pour la page, l'image fixe et la scène. */
export const WIDE_QUERY = "(width >= 48rem)";

/**
 * Largeur et hauteur de décor montrées par la bannière, en unités de scène. La
 * page en tire les proportions du cadre, la scène son cadrage, et l'image fixe
 * sa taille : les trois se superposent.
 */
export const FRAMES: Record<
  ServiceBannerKind,
  Record<BannerFormat, readonly [width: number, height: number]>
> = {
  laptop: { wide: [7.5, 4.9], compact: [6, 5.4] },
  panels: { wide: [8.2, 4.4], compact: [5.1, 5.7] },
  sphere: { wide: [2.5, 2.5], compact: [2.5, 2.5] },
  phone: { wide: [6.6, 5.3], compact: [5.3, 5.3] },
};
