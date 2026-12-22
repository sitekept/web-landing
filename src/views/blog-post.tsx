import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArticleBody } from "@/components/site/article-body";
import { BookCall } from "@/components/site/book-call";
import { PageHero } from "@/components/site/page-hero";
import { Sheet } from "@/components/site/section";
import { ArticleJsonLd } from "@/components/site/blog/article-json-ld";
import { FurtherReading } from "@/components/site/further-reading";
import { ROUTES } from "@/config/site";
import { blogCrossLinks } from "@/content/maillage";
import { getService } from "@/content/services";
import type { SiteLocale } from "@/i18n/locale";
import {
  getArticle,
  getArticles,
  getRelatedArticles,
} from "@/lib/content/blog";
import { getHeadings } from "@/lib/content/headings";
import { typo } from "@/lib/typo";
import { formatDate } from "@/lib/format-date";
import { linkLocalizer } from "@/lib/localized-routes";
import { buildPageMetadata } from "@/lib/page-metadata";
import { getMessage, getRawMessage } from "@/lib/site-messages";
import { notFoundMetadata } from "@/views/not-found";

/**
 * Lien de l'article vers sa page service : une des formulations de
 * `blog.serviceLink.<service>`, choisie d'après la clé de l'article (djb2), pour
 * que chaque article garde la même phrase, en français comme en anglais.
 */
function serviceLinkKey(
  service: string,
  articleKey: string,
  locale: SiteLocale
): string {
  const base = `blog.serviceLink.${service}`;
  const variants = Object.keys(getRawMessage(locale, base)).sort();
  let hash = 5381;
  for (let index = 0; index < articleKey.length; index += 1) {
    hash = (Math.imul(hash, 33) ^ articleKey.charCodeAt(index)) >>> 0;
  }
  return `${base}.${variants[hash % variants.length]}`;
}

/** Slugs à prérendre pour une langue : chaque article a un slug par langue. */
export function getBlogStaticParams(locale: SiteLocale) {
  return getArticles(locale).map(({ slug }) => ({ slug }));
}

export function blogPostMetadata(locale: SiteLocale, slug: string): Metadata {
  const article = getArticle(slug, locale);
  if (!article) return notFoundMetadata(locale);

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
  const service = getService(article.service);
  const serviceLabel = service.label[locale];
  const serviceLink = serviceLinkKey(article.service, article.key, locale);
  const related = getRelatedArticles(article);
  // Un article du blog déjà proposé plus bas n'est pas répété dans « Pour aller plus loin ».
  const shown = new Set(related.map((other) => `${ROUTES.blog}/${other.key}`));
  const liens = article.liens.filter((lien) => !shown.has(lien.href));
  // Thème de FAQ et section des Conditions du service de l'article, puis les
  // Réalisations : la formulation tourne d'un article à l'autre.
  const byKey = getArticles("fr")
    .map((other) => other.key)
    .sort();
  const sameService = getArticles("fr")
    .filter((other) => other.service === article.service)
    .map((other) => other.key)
    .sort();
  const crossLinks = blogCrossLinks(
    article.service,
    article.motsCles,
    sameService.indexOf(article.key),
    byKey.indexOf(article.key)
  );

  return (
    <>
      <ArticleJsonLd
        path={href(path)}
        headline={article.titre}
        description={article.seoDescription}
        publishedAt={article.datePublication}
        updatedAt={article.dateMiseAJour}
        author={article.auteur}
        locale={locale}
        section={serviceLabel}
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
          {/* Étiquette sans lien : la page service est liée en fin d'article,
              avec une phrase propre à l'article. */}
          <span className="font-semibold text-white">{serviceLabel}</span>
          <span aria-hidden="true"> · </span>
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
            <p className="max-w-[46rem] text-lead font-medium">
              {article.introduction}
            </p>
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

            <p className="mt-12 max-w-[46rem] border-l-4 border-electric pl-5 text-lead">
              {t(`${serviceLink}.before`)}
              <Link href={href(service.path)} className="link">
                {t(`${serviceLink}.anchor`)}
              </Link>
              {t(`${serviceLink}.after`)}
            </p>

            <FurtherReading
              id="plus-loin"
              locale={locale}
              className="mt-16 max-w-[42rem]"
              groups={[
                {
                  title: t("blog.links"),
                  links: [
                    ...liens.map((lien) => ({
                      to: lien.href,
                      label: lien.label,
                    })),
                    ...crossLinks.map((link) => ({
                      to: link.to,
                      label: link.label[locale],
                    })),
                  ],
                },
              ]}
            />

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
            className="order-first lg:sticky lg:top-28 lg:order-none lg:max-h-[calc(100dvh-8.5rem)] lg:self-start lg:overflow-y-auto"
          >
            <h2 id="sommaire" className="text-lg">
              {t("blog.toc")}
            </h2>
            <ol className="mt-3 space-y-1 text-base leading-snug text-ink-soft">
              {getHeadings(article.body).map((heading) => (
                <li key={heading.id}>
                  <a
                    href={`#${heading.id}`}
                    className="flex min-h-11 items-center py-1.5 underline-offset-4 hover:text-electric hover:underline"
                  >
                    {typo(heading.title, locale)}
                  </a>
                </li>
              ))}
            </ol>
          </nav>
        </div>

        <section className="mx-auto max-w-(--container-sheet) px-5 pb-section sm:px-8">
          <h2 className="text-title">{t("blog.related")}</h2>
          <ul className="mt-8 grid gap-x-12 md:grid-cols-2">
            {related.map((other) => (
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
      <BookCall
        locale={locale}
        title={typo(article.appelTitre, locale)}
        text={typo(article.appelTexte, locale)}
      />
    </>
  );
}
