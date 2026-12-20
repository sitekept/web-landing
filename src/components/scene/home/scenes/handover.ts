/**
 * Passages de relais : le même téléphone et le même ordinateur servent à
 * plusieurs scènes. À chaque moment, une seule les place.
 */
export const HANDOVER = {
  /** Le téléphone, sorti de l'image, revient par le bas pour les pubs. */
  ads: 5.5,
  /** Le téléphone et ses logos prennent leur place dans le réseau. */
  network: 7.52,
} as const;

/** Contour des appareils avant l'onde de choc : à peine perceptible. */
export const EDGE = 0.08;
