import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/site/article-body";
import { BookCall } from "@/components/site/book-call";
import { PageHero } from "@/components/site/page-hero";
import { Sheet } from "@/components/site/section";
import { BlogPostingJsonLd } from "@/components/structured-data";
import { ROUTES } from "@/config/site";
import type { SiteLocale } from "@/i18n/locale";
import { getArticle, getArticles, type Article } from "@/lib/content/blog";
import { getHeadings } from "@/lib/content/headings";
import { formatDate } from "@/lib/format-date";
import { linkLocalizer } from "@/lib/localized-routes";
import { buildPageMetadata } from "@/lib/page-metadata";
import { getMessage } from "@/lib/site-messages";

const RELATED_COUNT = 3;

/** Slugs à prérendre pour une langue : chaque article a un slug par langue. */
export function getBlogStaticParams(locale: SiteLocale) {
  return getArticles(locale).map(({ slug }) => ({ slug }));
}

export function blogPostMetadata(locale: SiteLocale, slug: string): Metadata {
  const article = getArticle(slug, locale);
  if (!article) return {};

  return buildPageMetadata({
    title: article.seoTitre,
    description: article.seoDescription,
    path: `${ROUTES.blog}/${article.key}`,
    locale,
    article: {
      publishedTime: article.datePublication,
      modifiedTime: article.dateMiseAJour,
    },
    image: article.image?.src,
  });
}

/** Même catégorie d'abord, puis les plus récents, sans ceux déjà cités. */
function getRelated(article: Article): Article[] {
  const linked = new Set(article.liens.map((lien) => lien.href));

  return getArticles(article.locale)
    .filter(
      (other) =>
        other.key !== article.key && !linked.has(`${ROUTES.blog}/${other.key}`)
    )
    .sort(
      (a, b) =>
        Number(b.categorie === article.categorie) -
        Number(a.categorie === article.categorie)
    )
    .slice(0, RELATED_COUNT);
}

export function BlogPostView({
  locale,
  slug,
}: {
  locale: SiteLocale;
  slug: string;
}) {
  const article = getArticle(slug, locale);
  if (!article) notFound();

  const href = linkLocalizer(locale);
  const t = (key: string) => getMessage(locale, key);
  const path = `${ROUTES.blog}/${article.key}`;
  const wasUpdated = article.dateMiseAJour !== article.datePublication;

  return (
    <>
      <BlogPostingJsonLd
        path={href(path)}
        headline={article.titre}
        description={article.seoDescription}
        publishedAt={article.datePublication}
        updatedAt={article.dateMiseAJour}
        author={article.auteur}
        locale={locale}
        citations={article.sources}
        image={article.image?.src}
      />
      <PageHero
        locale={locale}
        long
        title={article.titre}
        crumbs={[
          { name: t("navigation.blog"), path: ROUTES.blog },
          { name: article.titre, path },
        ]}
      >
        <p className="text-mist">
          {article.categorie}, {article.auteur}
          <br />
          <time dateTime={article.datePublication}>
            {t("blog.published")} {formatDate(article.datePublication, locale)}
          </time>
          {wasUpdated ? (
            <>
              {", "}
              <time dateTime={article.dateMiseAJour}>
                {t("blog.updated")} {formatDate(article.dateMiseAJour, locale)}
              </time>
            </>
          ) : null}
        </p>
      </PageHero>

      <Sheet>
        <div className="mx-auto grid max-w-(--container-sheet) gap-x-16 gap-y-12 px-5 py-16 sm:px-8 sm:py-24 lg:grid-cols-[minmax(0,1fr)_19rem]">
          <article className="min-w-0">
            <p className="max-w-[46rem] text-lead font-medium">{article.introduction}</p>
            {article.image ? (
              <Image
                src={article.image.src}
                alt={article.image.alt}
                width={article.image.largeur}
                height={article.image.hauteur}
                sizes="(min-width: 1024px) 800px, 92vw"
                className="mt-10 h-auto w-full rounded-panel"
              />
            ) : null}
            <div className="mt-12">
              <ArticleBody source={article.body} locale={locale} />
            </div>

            {article.liens.length > 0 ? (
              <section className="mt-16 max-w-[42rem] rounded-panel bg-ice-deep p-7 sm:p-9">
                <h2 className="text-title-sm">{t("blog.links")}</h2>
                <ul className="mt-4 space-y-2">
                  {article.liens.map((lien) => (
                    <li key={lien.href}>
                      <Link href={href(lien.href)} className="link">
                        {lien.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {article.sources.length > 0 ? (
              <section className="mt-14 max-w-[42rem]">
                <h2 className="text-title-sm">{t("blog.sources")}</h2>
                <ol className="mt-4 list-decimal space-y-2 pl-6 text-base text-ink-soft">
                  {article.sources.map((source) => (
                    <li key={source.url}>
                      <a
                        href={source.url}
                        rel="noopener"
                        target="_blank"
                        className="link break-words"
                      >
                        {source.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </section>
            ) : null}
          </article>

          <nav
            aria-labelledby="sommaire"
            className="order-first lg:order-none lg:sticky lg:top-28 lg:self-start"
          >
            <h2 id="sommaire" className="text-lg">
              {t("blog.toc")}
            </h2>
            <ol className="mt-3 space-y-1 text-base leading-snug text-ink-soft">
              {getHeadings(article.body).map((heading) => (
                <li key={heading.id}>
                  <a
                    href={`#${heading.id}`}
                    className="block py-1.5 underline-offset-4 hover:text-electric hover:underline"
                  >
                    {heading.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>

        <section className="mx-auto max-w-(--container-sheet) px-5 pb-section sm:px-8">
          <h2 className="text-title">{t("blog.related")}</h2>
          <ul className="mt-8 grid gap-x-12 md:grid-cols-3">
            {getRelated(article).map((other) => (
              <li key={other.slug} className="border-t-2 border-ice-line py-6">
                <p className="text-base text-ink-soft">{other.categorie}</p>
                <h3 className="mt-2 text-2xl leading-tight">
                  <Link
                    href={href(`${ROUTES.blog}/${other.key}`)}
                    className="underline-offset-4 hover:text-electric hover:underline"
                  >
                    {other.titre}
                  </Link>
                </h3>
              </li>
            ))}
          </ul>
          <Link href={href(ROUTES.blog)} className="btn btn-ice mt-6">
            {t("blog.all")}
          </Link>
        </section>
      </Sheet>
      <BookCall locale={locale} title={article.appelTitre} text={article.appelTexte} />
    </>
  );
}
