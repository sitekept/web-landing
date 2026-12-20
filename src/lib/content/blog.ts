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

/**
 * Articles proches d'un article, dans sa langue. Règle, calculée sur les
 * versions françaises pour que les deux langues proposent la même paire :
 *  1. les articles du blog cités dans son champ `liens`, dans leur ordre ;
 *  2. puis les autres, classés par : même service, nombre de mots-clés
 *     (`motsCles`) communs, même étiquette (`categorie`), date de publication
 *     la plus récente, et enfin slug français (ordre stable d'un build à
 *     l'autre).
 * Jamais l'article lui-même.
 */
export function getRelatedArticles(article: Article, count = 2): Article[] {
  const source = getArticleByKey(article.key, "fr")!;
  const others = getArticles("fr").filter((other) => other.key !== source.key);

  const linked = source.liens
    .map((lien) => lien.href.match(/^\/blog\/([a-z0-9-]+)$/)?.[1])
    .flatMap((key) => others.filter((other) => other.key === key));

  const score = (other: Article) => [
    Number(other.service === source.service),
    other.motsCles.filter((mot) => source.motsCles.includes(mot)).length,
    Number(other.categorie === source.categorie),
  ];
  const ranked = others
    .filter((other) => !linked.includes(other))
    .sort((a, b) => {
      const [sa, sb] = [score(a), score(b)];
      const diff = sa.findIndex((value, i) => value !== sb[i]);
      if (diff !== -1) return sb[diff] - sa[diff];
      return (
        b.datePublication.localeCompare(a.datePublication) ||
        a.key.localeCompare(b.key)
      );
    });

  return [...linked, ...ranked]
    .slice(0, count)
    .map((other) => getArticleByKey(other.key, article.locale)!);
}
