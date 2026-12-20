import type { Metadata } from "next";
import Link from "next/link";
import { BookCall } from "@/components/site/book-call";
import { PageHero } from "@/components/site/page-hero";
import { Sheet } from "@/components/site/section";
import { ROUTES } from "@/config/site";
import { SERVICE_LIST } from "@/content/services";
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

/**
 * Index du blog : un sommaire par service, puis une section par service (ancre
 * `#<identifiant du service>`), sans les services qui n'ont aucun article.
 * Page statique, aucun JavaScript : le sommaire est fait de liens d'ancre.
 */
export function BlogIndexView({ locale }: { locale: SiteLocale }) {
  const href = linkLocalizer(locale);
  const t = (key: string, values?: Record<string, string | number>) =>
    getMessage(locale, key, values);
  const articles = getArticles(locale);
  const groups = SERVICE_LIST.map((service) => ({
    service,
    label: service.label[locale],
    articles: articles.filter((article) => article.service === service.id),
  })).filter((group) => group.articles.length > 0);
  const count = (n: number) =>
    n === 1 ? t("blog.articleCountOne") : t("blog.articleCount", { count: n });

  return (
    <>
      <PageHero
        locale={locale}
        title={t("blog.title")}
        lead={t("blog.lead")}
        crumbs={[{ name: t("navigation.blog"), path: ROUTES.blog }]}
      />
      <Sheet id="articles">
        <div className="mx-auto max-w-(--container-sheet) px-5 py-section sm:px-8">
          <nav aria-labelledby="par-service">
            <h2 id="par-service" className="text-lg">
              {t("blog.byService")}
            </h2>
            <ul className="mt-3 flex flex-wrap gap-3">
              {groups.map((group) => (
                <li key={group.service.id}>
                  <a
                    href={`#${group.service.id}`}
                    className="btn btn-ice"
                  >
                    {group.label}
                    <span className="font-normal text-ink-soft">
                      {count(group.articles.length)}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          {groups.map((group) => (
            <section
              key={group.service.id}
              id={group.service.id}
              aria-labelledby={`${group.service.id}-titre`}
              className="mt-16 scroll-mt-28 sm:mt-20"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-2">
                <h2 id={`${group.service.id}-titre`} className="text-title">
                  {group.label}
                </h2>
                <Link
                  href={href(group.service.path)}
                  className="link inline-flex min-h-11 items-center"
                >
                  {t("blog.seeService", { service: group.label })}
                </Link>
              </div>
              <ul className="mt-8">
                {group.articles.map((article) => (
                  <li
                    key={article.slug}
                    className="group relative grid gap-x-12 gap-y-3 border-t-2 border-ice-line py-9 last:border-b-2 lg:grid-cols-[13rem_minmax(0,1fr)] lg:py-11"
                  >
                    <p className="text-ink-soft">
                      <span className="font-bold text-ink">{group.label}</span>
                      <br />
                      {article.categorie}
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
            </section>
          ))}
        </div>
      </Sheet>
      <BookCall locale={locale} />
    </>
  );
}
