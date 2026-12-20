/**
 * Point d'ancrage posé au début d'une section. Invisible et sans hauteur : il
 * dit seulement à la scène où commence la section, et sous quel nom.
 *
 * Doit être un enfant direct de la section : c'est la boîte de son parent qui
 * est mesurée (voir `scroll-progress.ts`).
 */
export function SceneAnchor({ id }: { id: string }) {
  return (
    <span
      aria-hidden="true"
      data-scene-anchor={id}
      className="pointer-events-none absolute left-0 top-0 block size-0"
    />
  );
}
