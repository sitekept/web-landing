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
  lead?: string;
  /** De la première page sous l'accueil jusqu'à la page courante. */
  crumbs: Crumb[];
  /** Titre long (articles) : corps plus petit, lignes plus longues. */
  long?: boolean;
  children?: ReactNode;
}

/** En-tête des pages intérieures : fil d'Ariane, titre, chapeau, actions. */
export function PageHero({
  locale,
  title,
  lead,
  crumbs,
  long = false,
  children,
}: PageHeroProps) {
  const href = linkLocalizer(locale);
  const trail = [
    { name: locale === "fr" ? "Accueil" : "Home", path: "/" },
    ...crumbs,
  ].map((crumb) => ({ ...crumb, path: href(crumb.path) }));
  const parents = trail.slice(0, -1);

  return (
    <header className="relative px-5 pb-16 pt-32 sm:px-8 sm:pb-24 sm:pt-44">
      <SceneAnchor id="entete" />
      <BreadcrumbJsonLd items={trail} />
      <div className="mx-auto max-w-7xl">
        <nav aria-label={locale === "fr" ? "Fil d'Ariane" : "Breadcrumb"}>
          <ol className="flex flex-wrap items-center gap-x-2 text-base text-mist">
            {parents.map((crumb, index) => (
              <li key={crumb.path} className="flex items-center gap-2">
                {index > 0 ? <span aria-hidden="true">/</span> : null}
                <Link
                  href={crumb.path}
                  className="inline-block py-2 underline-offset-4 hover:underline"
                >
                  {crumb.name}
                </Link>
              </li>
            ))}
            <li aria-current="page" className="sr-only">
              {trail[trail.length - 1].name}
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
