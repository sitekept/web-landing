import { LOGO_S } from "@/config/logo";
import { SceneSlot } from "./scene-slot";

/**
 * Fond de toutes les pages, et future place de la scène 3D.
 *
 * Fixe, derrière le contenu, ignoré par les lecteurs d'écran et par la souris.
 * Il vit dans le layout : il ne se démonte pas d'une page à l'autre, la scène
 * non plus. Tout le texte reste du HTML rendu au-dessus : la page se lit et
 * s'indexe sans elle.
 *
 * En attendant : un fond uni et le S du logo, à plat. C'est ce S que la scène
 * déroulera ; il reste comme repli quand elle ne se charge pas.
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
        className="absolute -right-[38vw] top-[8vh] h-[105vh] w-auto text-night-raised sm:-right-[8vw]"
        fill="currentColor"
      >
        <path d={LOGO_S.path} />
      </svg>
      <SceneSlot />
    </div>
  );
}
