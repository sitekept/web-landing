import Link from "next/link";
import type { ReactNode } from "react";
import { SceneAnchor } from "@/components/scene";
import { BreadcrumbJsonLd } from "@/components/structured-data";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { cn } from "@/lib/utils";

export interface Crumb {
  name: string;
  /** Chemin français. */
  path: string;
}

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

/**
 * En-tête des pages intérieures : fil d'Ariane, titre, chapeau, actions.
 *
 * Le fil d'Ariane est visible, de l'accueil à la page courante (dernier
 * élément, sans lien, `aria-current="page"`), et doublé de ses données
 * structurées `BreadcrumbList`.
 */
export function PageHero({
  locale,
  title,
  lead,
  crumbs,
  long = false,
  compact = false,
  children,
}: PageHeroProps) {
  const href = linkLocalizer(locale);
  const trail = [
    { name: locale === "fr" ? "Accueil" : "Home", path: "/" },
    ...crumbs,
  ].map((crumb) => ({ ...crumb, path: href(crumb.path) }));
  const parents = trail.slice(0, -1);
  const current = trail[trail.length - 1];

  return (
    <header
      className={cn(
        "relative px-5 pt-32 sm:px-8 sm:pt-44",
        compact ? "pb-10 sm:pb-14" : "pb-16 sm:pb-24"
      )}
    >
      <SceneAnchor id="entete" />
      <BreadcrumbJsonLd items={trail} />
      <div className="mx-auto max-w-7xl">
        <nav aria-label={locale === "fr" ? "Fil d'Ariane" : "Breadcrumb"}>
          <ol className="flex flex-wrap items-center gap-x-2 text-base text-mist">
            {parents.map((crumb, index) => (
              <li key={crumb.path} className="flex items-center gap-2">
                {index > 0 ? <span aria-hidden="true">›</span> : null}
                <Link
                  href={crumb.path}
                  className="inline-flex min-h-11 min-w-11 items-center justify-center underline-offset-4 hover:text-white hover:underline"
                >
                  {crumb.name}
                </Link>
              </li>
            ))}
            {/* Titre long, sur mobile : il ne tient pas sur la ligne et le
                `<h1>` le répète juste dessous. Il reste lu à voix haute. */}
            <li
              aria-current="page"
              className={cn(
                "flex max-w-full items-baseline gap-2 font-semibold text-white",
                long && current.name === title && "max-sm:sr-only"
              )}
            >
              <span aria-hidden="true" className="font-normal text-mist">
                ›
              </span>
              <span className="min-w-0 sm:max-w-[32ch] sm:truncate">{current.name}</span>
            </li>
          </ol>
        </nav>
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
