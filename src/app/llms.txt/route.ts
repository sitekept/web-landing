import { ROUTES, SITE } from "@/config/site";
import { getConditionsContent } from "@/content/conditions-de-vente";
import { getFaqContent } from "@/content/faq";
import { getMetierPage, metierPages } from "@/content/metier-pages";
import { OFFERS, formatOfferPrice } from "@/content/pricing";
import { SERVICE_LIST, getServiceOfferIds } from "@/content/services";
import { getServiceContent } from "@/content/services/index";
import type { SiteLocale } from "@/i18n/locale";
import { getArticles } from "@/lib/content/blog";
import { getOffres } from "@/lib/content/offres";
import { getRealisations } from "@/lib/content/realisations";
import { absoluteUrl, localizePath } from "@/lib/localized-routes";
import { getMessage } from "@/lib/site-messages";

/**
 * `GET /llms.txt` : résumé du site pour les moteurs de réponse IA. Écrit au
 * build à partir des mêmes données que les pages (registre des services,
 * `pricing.ts`, contenus) : il ne peut pas les contredire, et une réalisation
 * ajoutée y apparaît toute seule.
 */
export const dynamic = "force-static";

const HEADINGS = {
  fr: {
    services: "Services",
    prices: "Prix",
    pages: "Pages principales",
    tradeOffers: "Offres par métier",
    work: "Projets",
    trades: "Sites par métier",
    articles: "Articles",
  },
  en: {
    services: "Services",
    prices: "Prices",
    pages: "Main pages",
    tradeOffers: "Offers by trade",
    work: "Projects",
    trades: "Websites by trade",
    articles: "Articles",
  },
} as const;

function summary(locale: SiteLocale): string {
  const h = HEADINGS[locale];
  const t = (key: string) => getMessage(locale, key);
  const colon = locale === "fr" ? " : " : ": ";
  const link = (label: string, path: string, text?: string) =>
    `- [${label}](${absoluteUrl(localizePath(path, locale))})${text ? `: ${text}` : ""}`;
  const section = (title: string, lines: string[]) =>
    [`## ${title}`, "", ...lines, ""].join("\n");

  return [
    section(
      h.services,
      SERVICE_LIST.map((service) =>
        link(
          getServiceContent(service.id, locale).h1,
          service.path,
          service.description[locale]
        )
      )
    ),
    section(
      h.prices,
      SERVICE_LIST.flatMap((service) =>
        getServiceOfferIds(service.id).map(
          (id) =>
            `- ${OFFERS[id].label[locale]}${colon}${formatOfferPrice(id, locale)} (${service.label[locale]})`
        )
      )
    ),
    section(h.pages, [
      link(t("navigation.home"), ROUTES.home),
      link(t("navigation.pricing"), ROUTES.pricing),
      link(getFaqContent(locale).h1, ROUTES.faq, getFaqContent(locale).lead),
      link(
        getConditionsContent(locale).h1,
        ROUTES.conditions,
        getConditionsContent(locale).metaDescription
      ),
      link(t("navigation.projects"), ROUTES.work),
      link(t("navigation.blog"), ROUTES.blog),
      link(t("navigation.offers"), ROUTES.offers),
      link(t("booking.title"), ROUTES.book, t("booking.metaDescription")),
      link(t("navigation.visibility"), ROUTES.visibility),
    ]),
    section(
      h.tradeOffers,
      getOffres().map((offre) =>
        link(offre.titre[locale], `${ROUTES.offers}/${offre.slug.fr}`, offre.accroche[locale])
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
