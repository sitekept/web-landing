import "server-only";
import matter from "gray-matter";
import type { SiteLocale } from "@/i18n/locale";
import {
  listContentFiles,
  memoizeContent,
  parseContent,
} from "@/lib/content/read-content";
import { articleSchema, type ArticleData } from "@/lib/content/schemas";

export interface Article extends ArticleData {
  /** Nom du fichier : c'est l'adresse de l'article dans sa langue. */
  slug: string;
  /** Slug français, commun aux deux langues : il relie les traductions. */
  key: string;
  locale: SiteLocale;
  /** Corps de l'article, en MDX. */
  body: string;
}

function loadLocale(locale: SiteLocale): Article[] {
  return listContentFiles(`blog/${locale}`, ".mdx").map(({ slug, file, raw }) => {
    const { data, content } = matter(raw);
    const article = parseContent(articleSchema, data, file);

    if (locale === "en" && !article.articleFr) {
      throw new Error(`${file} : le champ « articleFr » est obligatoire.`);
    }

    return {
      ...article,
      slug,
      key: locale === "fr" ? slug : article.articleFr!,
      locale,
      body: content,
    };
  });
}

/** Charge les deux langues ensemble pour vérifier que chaque article a sa paire. */
const loadArticles = memoizeContent((): Record<SiteLocale, Article[]> => {
  const byDate = (a: Article, b: Article) =>
    b.datePublication.localeCompare(a.datePublication) ||
    a.key.localeCompare(b.key);
  const fr = loadLocale("fr").sort(byDate);
  const en = loadLocale("en").sort(byDate);

  const missing = [
    ...fr.filter((a) => !en.some((b) => b.key === a.key)),
    ...en.filter((a) => !fr.some((b) => b.key === a.key)),
  ];
  if (missing.length > 0) {
    throw new Error(
      `Articles sans traduction : ${missing
        .map((article) => `content/blog/${article.locale}/${article.slug}.mdx`)
        .join(", ")}`
    );
  }

  return { fr, en };
});

/** Articles d'une langue, du plus récent au plus ancien. */
export function getArticles(locale: SiteLocale): Article[] {
  return loadArticles()[locale];
}

export function getArticle(
  slug: string,
  locale: SiteLocale
): Article | undefined {
  return getArticles(locale).find((article) => article.slug === slug);
}

/** Retrouve un article dans une langue à partir de son slug français. */
export function getArticleByKey(
  key: string,
  locale: SiteLocale
): Article | undefined {
  return getArticles(locale).find((article) => article.key === key);
}
