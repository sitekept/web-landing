import { ramp } from "../track";

/**
 * Le passage de la boutique au site vitrine, pendant la pause du récit
 * (`SHOWCASE`, `timeline.ts`). Moments en part de cette pause : les produits se
 * reposent dans la boutique, la page défile, puis le site vitrine reste à lire.
 */
const DOCK = [0, 0.22] as const;
const SLIDE = [0.22, 0.64] as const;

/** Les produits flottent devant la boutique (1) ou y sont reposés (0). */
export const floatAt = (showcase: number) => 1 - ramp(showcase, ...DOCK);

/** Défilement des écrans : 0, la boutique ; 1, le site vitrine. */
export const slideAt = (showcase: number) => ramp(showcase, ...SLIDE);
