import type { ReactNode } from "react";
import { SceneAnchor } from "@/components/scene";
import { cn } from "@/lib/utils";

interface SectionProps {
  /** Nom de la section : ancre de l'URL (`#methode`) et repère de la scène 3D. */
  id: string;
  children: ReactNode;
  className?: string;
  /** Classes de la colonne intérieure. */
  innerClassName?: string;
  "aria-labelledby"?: string;
}

/**
 * Section de page. Transparente : le fond commun (et demain la scène 3D) reste
 * visible derrière. Pose elle-même le point d'ancrage de la scène : ajouter,
 * déplacer ou retirer une section ne demande rien d'autre.
 */
export function Section({
  id,
  children,
  className,
  innerClassName,
  ...aria
}: SectionProps) {
  return (
    <section
      id={id}
      className={cn("relative scroll-mt-28 px-5 py-section sm:px-8", className)}
      {...aria}
    >
      <SceneAnchor id={id} />
      <div className={cn("mx-auto max-w-7xl", innerClassName)}>{children}</div>
    </section>
  );
}

/**
 * Feuille, un peu plus claire que le fond, pour les textes longs : articles, pages légales, guides.
 * Sa couleur est peinte sous la bulle IA (`scene/bubble`), qui passe ainsi entre
 * la feuille et ses textes ; voir `.sheet-ground` dans `site.css`.
 */
export function Sheet({
  id = "contenu",
  children,
  className,
}: {
  id?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      id={id}
      className={cn(
        "sheet sheet-ground relative scroll-mt-28 overflow-clip rounded-xl",
        className
      )}
    >
      <SceneAnchor id={id} />
      {children}
    </div>
  );
}
