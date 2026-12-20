import type { Metadata } from "next";
import Link from "next/link";
import { BookCall } from "@/components/site/book-call";
import { PageHero } from "@/components/site/page-hero";
import { Sheet } from "@/components/site/section";
import { ROUTES } from "@/config/site";
import type { SiteLocale } from "@/i18n/locale";
import { getArticles } from "@/lib/content/blog";
import { formatDate } from "@/lib/format-date";
import { linkLocalizer } from "@/lib/localized-routes";
import { buildPageMetadata } from "@/lib/page-metadata";
import { getMessage } from "@/lib/site-messages";

export function blogIndexMetadata(locale: SiteLocale): Metadata {
  return buildPageMetadata({
    title: getMessage(locale, "blog.metaTitle"),
    description: getMessage(locale, "blog.metaDescription"),
    path: ROUTES.blog,
    locale,
  });
}

export function BlogIndexView({ locale }: { locale: SiteLocale }) {
  const href = linkLocalizer(locale);

  return (
    <>
      <PageHero
        locale={locale}
        title={getMessage(locale, "blog.title")}
        lead={getMessage(locale, "blog.lead")}
        crumbs={[{ name: getMessage(locale, "navigation.blog"), path: ROUTES.blog }]}
      />
      <Sheet id="articles">
        <div className="mx-auto max-w-(--container-sheet) px-5 py-section sm:px-8">
          <h2 className="sr-only">{getMessage(locale, "blog.listTitle")}</h2>
          <ul>
            {getArticles(locale).map((article) => (
              <li
                key={article.slug}
                className="group relative grid gap-x-12 gap-y-3 border-t-2 border-ice-line py-9 last:border-b-2 lg:grid-cols-[13rem_minmax(0,1fr)] lg:py-11"
              >
                <p className="text-ink-soft">
                  <span className="font-bold text-ink">{article.categorie}</span>
                  <br />
                  <time dateTime={article.datePublication}>
                    {formatDate(article.datePublication, locale)}
                  </time>
                </p>
                <div>
                  <h3 className="max-w-[26ch] text-title-sm transition-colors group-hover:text-electric sm:text-[2.25rem]">
                    <Link
                      href={href(`${ROUTES.blog}/${article.key}`)}
                      className="after:absolute after:inset-0"
                    >
                      {article.titre}
                    </Link>
                  </h3>
                  <p className="mt-4 max-w-[62ch] text-ink-soft">{article.extrait}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </Sheet>
      <BookCall locale={locale} />
    </>
  );
}
