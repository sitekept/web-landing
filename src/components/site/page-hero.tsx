import type { ReactNode } from "react";
import { SceneAnchor } from "@/components/scene";
import { Breadcrumb, type Crumb } from "@/components/site/breadcrumb";
import type { SiteLocale } from "@/i18n/locale";
import { cn } from "@/lib/utils";

interface PageHeroProps {
  locale: SiteLocale;
  /** Unique `<h1>` de la page. */
  title: string;
  lead?: ReactNode;
  /** De la première page sous l'accueil jusqu'à la page courante. */
  crumbs: Crumb[];
  /** Titre long (articles) : corps plus petit, lignes plus longues. */
  long?: boolean;
  /** Moins de marge sous l'en-tête : un bloc le suit de près (pages service). */
  compact?: boolean;
  children?: ReactNode;
}

/** En-tête des pages intérieures : fil d'Ariane, titre, chapeau, actions. */
export function PageHero({
  locale,
  title,
  lead,
  crumbs,
  long = false,
  compact = false,
  children,
}: PageHeroProps) {
  return (
    <header
      className={cn(
        "relative px-5 pt-32 sm:px-8 sm:pt-44",
        compact ? "pb-10 sm:pb-14" : "pb-16 sm:pb-24"
      )}
    >
      <SceneAnchor id="entete" />
      <div className="mx-auto max-w-7xl">
        <Breadcrumb locale={locale} title={title} crumbs={crumbs} long={long} />
        <h1
          className={cn(
            "enter mt-4",
            long ? "max-w-[24ch] text-title" : "max-w-[18ch] text-hero"
          )}
        >
          {title}
        </h1>
        {lead ? (
          <p className="mt-7 max-w-[46ch] text-lead text-mist">{lead}</p>
        ) : null}
        {children ? <div className="mt-9">{children}</div> : null}
      </div>
    </header>
  );
}
