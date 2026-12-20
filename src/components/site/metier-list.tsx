import Link from "next/link";
import { getMetierPage, metierPages } from "@/content/metier-pages";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { cn } from "@/lib/utils";

/**
 * Les pages métier (`src/content/metier-pages*.ts`), en deux colonnes, avec
 * leur titre dans la langue de la page. Sur `/offres` et sur la page service
 * Site internet. À poser dans une feuille claire.
 */
export function MetierList({
  locale,
  className,
}: {
  locale: SiteLocale;
  className?: string;
}) {
  const href = linkLocalizer(locale);

  return (
    <ul className={cn("grid gap-x-12 md:grid-cols-2", className)}>
      {metierPages.map((page) => (
        <li key={page.slug} className="border-t-2 border-ice-line">
          <Link
            href={href(`/${page.slug}`)}
            className="block py-4 text-xl font-bold underline-offset-4 hover:text-electric hover:underline"
          >
            {getMetierPage(page.slug, locale).h1}
          </Link>
        </li>
      ))}
    </ul>
  );
}
