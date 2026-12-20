import Link from "next/link";
import { ROUTES } from "@/config/site";
import type { ServiceId } from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { getServiceArticles } from "@/lib/content/service-articles";
import { linkLocalizer } from "@/lib/localized-routes";

const TITLE = { fr: "À lire aussi", en: "Further reading" } as const;

/**
 * Bloc « À lire aussi » d'une page service : les articles du registre
 * (`src/content/services.ts`), avec leur titre et leur lien dans la langue de
 * la page. À poser dans une feuille claire (`Sheet`).
 */
export function ReadAlso({
  service,
  locale,
}: {
  service: ServiceId;
  locale: SiteLocale;
}) {
  const href = linkLocalizer(locale);
  const articles = getServiceArticles(service, locale);

  return (
    <section
      aria-labelledby="a-lire-titre"
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16"
    >
      <h2 id="a-lire-titre" className="max-w-[12ch] text-title">
        {TITLE[locale]}
      </h2>
      <ul className="border-t-2 border-ice-line">
        {articles.map((article) => (
          <li key={article.key} className="border-b-2 border-ice-line">
            <Link
              href={href(`${ROUTES.blog}/${article.key}`)}
              className="group flex items-baseline justify-between gap-6 py-5 text-xl font-bold leading-snug tracking-tight hover:text-electric"
            >
              <span className="underline-offset-4 group-hover:underline">
                {article.titre}
              </span>
              <span aria-hidden="true" className="shrink-0 text-electric">
                →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
