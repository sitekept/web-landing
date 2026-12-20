import Link from "next/link";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { cn } from "@/lib/utils";

export interface FurtherLink {
  /** Chemin français, ancre comprise ; traduit ici. */
  to: string;
  label: string;
}

export interface FurtherGroup {
  title: string;
  links: FurtherLink[];
}

/**
 * Bloc « Pour aller plus loin » : une ou deux listes de liens courtes, dans un
 * panneau. `tone="light"` dans une feuille claire, `tone="dark"` sur le fond de
 * nuit. Composant serveur, sans JavaScript. Chaque lien fait au moins 44 px de
 * haut.
 */
export function FurtherReading({
  id,
  locale,
  groups,
  tone = "light",
  className,
}: {
  id: string;
  locale: SiteLocale;
  groups: FurtherGroup[];
  tone?: "light" | "dark";
  className?: string;
}) {
  const href = linkLocalizer(locale);

  return (
    <section
      id={id}
      aria-labelledby={groups.map((_, index) => `${id}-${index}`).join(" ")}
      className={cn(
        "rounded-panel p-7 sm:p-9",
        tone === "light" ? "bg-ice-deep text-ink" : "border-2 border-night-line",
        groups.length > 1 && "grid gap-x-12 gap-y-8 md:grid-cols-2",
        className
      )}
    >
      {groups.map((group, index) => (
        <div key={group.title}>
          <h2 id={`${id}-${index}`} className="text-title-sm">
            {group.title}
          </h2>
          <ul className="mt-3">
            {group.links.map((link) => (
              <li key={link.to + link.label}>
                <Link
                  href={href(link.to)}
                  className={cn(
                    "link inline-flex min-h-11 items-center py-1",
                    tone === "light" && "text-electric"
                  )}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
