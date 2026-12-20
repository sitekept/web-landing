import { ROUTES, SITE } from "@/config/site";
import { whatWeBuild } from "@/content/accueil";
import { getMetierPage, metierPages } from "@/content/metier-pages";
import type { SiteLocale } from "@/i18n/locale";
import { getArticles } from "@/lib/content/blog";
import { getOffres } from "@/lib/content/offres";
import { getRealisations } from "@/lib/content/realisations";
import { absoluteUrl, localizePath } from "@/lib/localized-routes";
import { getMessage } from "@/lib/site-messages";

/**
 * `GET /llms.txt` : résumé du site pour les moteurs de réponse IA. Écrit au
 * build à partir des mêmes données que les pages : il ne peut pas les
 * contredire, et une réalisation ajoutée y apparaît toute seule.
 */
export const dynamic = "force-static";

const HEADINGS = {
  fr: {
    build: "Ce que Sitekept construit",
    offers: "Offres",
    work: "Réalisations",
    trades: "Sites par métier",
    articles: "Articles",
    pages: "Pages principales",
  },
  en: {
    build: "What Sitekept builds",
    offers: "Offers",
    work: "Our work",
    trades: "Websites by trade",
    articles: "Articles",
    pages: "Main pages",
  },
} as const;

function summary(locale: SiteLocale): string {
  const h = HEADINGS[locale];
  const t = (key: string) => getMessage(locale, key);
  const link = (label: string, path: string, text?: string) =>
    `- [${label}](${absoluteUrl(localizePath(path, locale))})${text ? `: ${text}` : ""}`;
  const section = (title: string, lines: string[]) =>
    [`## ${title}`, "", ...lines, ""].join("\n");

  return [
    section(
      h.build,
      whatWeBuild.items.map((item) => `- ${item.title[locale]}: ${item.text[locale]}`)
    ),
    section(
      h.offers,
      getOffres().map((offre) =>
        link(
          offre.titre[locale],
          `${ROUTES.offers}/${offre.slug.fr}`,
          [offre.accroche[locale], offre.prix?.affichage[locale]].filter(Boolean).join(" ")
        )
      )
    ),
    section(
      h.work,
      getRealisations().map((item) =>
        link(
          item.titre[locale],
          `${ROUTES.work}/${item.slug}`,
          `${item.resume[locale]} (${t(item.statut === "En cours" ? "work.inProgress" : "work.delivered")})`
        )
      )
    ),
    section(h.pages, [
      link(t("navigation.home"), ROUTES.home),
      link(t("booking.title"), ROUTES.book, t("booking.metaDescription")),
      link(t("navigation.pricing"), ROUTES.pricing),
      link(t("navigation.visibility"), ROUTES.visibility),
      link(t("navigation.templates"), ROUTES.templates),
    ]),
    section(
      h.trades,
      metierPages.map((page) => link(getMetierPage(page.slug, locale).h1, `/${page.slug}`))
    ),
    section(
      h.articles,
      getArticles(locale).map((article) =>
        link(article.titre, `${ROUTES.blog}/${article.key}`, article.extrait)
      )
    ),
  ].join("\n");
}

export function GET() {
  const body = [
    `# ${SITE.name}`,
    "",
    `> ${getMessage("fr", "metadata.description")}`,
    "",
    `Contact : ${SITE.email}, ${SITE.phone.display}`,
    "",
    summary("fr"),
    "# English",
    "",
    `> ${getMessage("en", "metadata.description")}`,
    "",
    summary("en"),
  ].join("\n");

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
