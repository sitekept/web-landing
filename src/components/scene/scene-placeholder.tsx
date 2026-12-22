import { LOGO_S } from "@/config/logo";

/**
 * Fond de toutes les pages : un fond uni et le S du logo, à plat. Fixe, derrière
 * le contenu, ignoré par les lecteurs d'écran et par la souris. L'accueil pose
 * son propre fond par-dessus, avec la scène 3D (`home/home-scene.tsx`).
 */
export function ScenePlaceholder() {
  return (
    <div
      aria-hidden="true"
      data-scene-placeholder
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-night"
    >
      <svg
        viewBox={LOGO_S.viewBox}
        className="absolute -right-[38vw] top-[8vh] h-[105vh] w-auto text-night-raised/55 sm:-right-[8vw]"
        fill="currentColor"
      >
        <path d={LOGO_S.path} />
      </svg>
    </div>
  );
}
