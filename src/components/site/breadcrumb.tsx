import Link from "next/link";
import { BreadcrumbJsonLd } from "@/components/structured-data";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { cn } from "@/lib/utils";

export interface Crumb {
  name: string;
  /** Chemin français. */
  path: string;
}

/**
 * Fil d'Ariane visible, de l'accueil à la page courante (dernier élément, sans
 * lien, `aria-current="page"`), doublé de ses données structurées
 * `BreadcrumbList`. `title` : le `<h1>` de la page.
 */
export function Breadcrumb({
  locale,
  title,
  crumbs,
  long = false,
}: {
  locale: SiteLocale;
  title: string;
  crumbs: Crumb[];
  long?: boolean;
}) {
  const href = linkLocalizer(locale);
  const trail = [
    { name: locale === "fr" ? "Accueil" : "Home", path: "/" },
    ...crumbs,
  ].map((crumb) => ({ ...crumb, path: href(crumb.path) }));
  const parents = trail.slice(0, -1);
  const current = trail[trail.length - 1];

  return (
    <>
      <BreadcrumbJsonLd items={trail} />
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
    </>
  );
}
