import Link from "next/link";
import { ROUTES } from "@/config/site";
import {
  ADS_BUDGET_RATE,
  SOCIAL_AUTOMATION_SETUP_BUSINESS_DAYS,
  formatOfferPrice,
  formatPercent,
} from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { businessDays } from "./format";
import type { ServiceContent } from "./types";

/**
 * Page service « Réseaux sociaux et publicité ». Contenu court, à compléter :
 * voir la forme attendue dans `types.ts`.
 */
export function getContent(locale: SiteLocale): ServiceContent {
  const href = linkLocalizer(locale);
  const days = businessDays(SOCIAL_AUTOMATION_SETUP_BUSINESS_DAYS, locale);
  const automation = formatOfferPrice("reseaux-automatisation", locale);
  const content = formatOfferPrice("contenus-essentiel", locale);
  const ads = formatOfferPrice("pubs", locale);
  const adsRate = formatPercent(ADS_BUDGET_RATE, locale);

  if (locale === "en") {
    return {
      metaTitle: "Social media and paid ads management | Sitekept",
      metaDescription:
        "Sitekept prepares your posts and manages your paid ads. Every post is approved by you, the ad accounts stay in your name, with no commitment.",
      h1: "Social media and ads",
      lead: (
        <>
          <p>
            We prepare your posts and manage your ads, and nothing goes out
            without your approval.
          </p>
          <p>The ad accounts stay in your name.</p>
        </>
      ),
      sections: [
        {
          id: "formules",
          title: "Three ways to work together",
          body: (
            <ul>
              <li>
                <strong>Automation ({automation}, once)</strong>: we create
                your Facebook, Instagram and TikTok pages and a publishing
                interface, set up in {days}. Every piece of content is approved
                before it goes out.
              </li>
              <li>
                <strong>Content packs (from {content})</strong>: the posts are
                created by the agency, each one a visual and its copy, approved
                by you before publication.
              </li>
              <li>
                <strong>Paid ads management ({ads})</strong>, or {adsRate} of
                the ad budget if that amount is higher. The visuals for the ads
                are included.
              </li>
            </ul>
          ),
        },
      ],
      faq: [
        {
          question: "Is the ad budget included?",
          answer:
            "No. The ad budget is never included: you pay the platforms directly, and the ad accounts stay in your name.",
        },
        {
          question: "Are results guaranteed?",
          answer:
            "No. No result is guaranteed: we commit to the management and to the work delivered.",
        },
      ],
      closing: {
        title: "Let's talk about your visibility.",
        body: (
          <p>
            Content packs start at {content}, and paid ads management is{" "}
            {ads}, with no commitment. All prices are on the{" "}
            <Link href={href(ROUTES.pricing)}>Pricing page</Link>, and the
            details of the offers in the{" "}
            <Link href={href(ROUTES.conditions)}>Terms of sale</Link>.
          </p>
        ),
      },
    };
  }

  return {
    metaTitle: "Réseaux sociaux et publicité en ligne | Sitekept",
    metaDescription:
      "Sitekept prépare vos publications et gère vos publicités payantes. Chaque post est validé par vous, les comptes pub restent à votre nom, sans engagement.",
    h1: "Réseaux sociaux et publicité",
    lead: (
      <>
        <p>
          On prépare vos publications et on gère vos publicités, et rien ne part
          sans votre validation.
        </p>
        <p>Les comptes pub restent à votre nom.</p>
      </>
    ),
    sections: [
      {
        id: "formules",
        title: "Trois façons de travailler ensemble",
        body: (
          <ul>
            <li>
              <strong>Automatisation ({automation}, une fois)</strong> : on crée
              vos pages Facebook, Instagram et TikTok et une interface de
              publication, mise en place en {days}. Chaque contenu est validé
              avant de partir.
            </li>
            <li>
              <strong>Packs de contenus (à partir de {content})</strong> : les
              posts sont créés par l&apos;agence, chacun avec son visuel et son
              texte, et validés par vous avant publication.
            </li>
            <li>
              <strong>Gestion des pubs payantes ({ads})</strong>, ou {adsRate}{" "}
              du budget pub si ce montant est plus élevé. Les visuels des pubs
              sont compris.
            </li>
          </ul>
        ),
      },
    ],
    faq: [
      {
        question: "Le budget publicitaire est-il compris ?",
        answer:
          "Non. Le budget pub n'est jamais compris : vous payez les plateformes en direct, et les comptes pub restent à votre nom.",
      },
      {
        question: "Les résultats sont-ils garantis ?",
        answer:
          "Non. Aucun résultat n'est garanti : on s'engage sur la gestion et sur le travail fourni.",
      },
    ],
    closing: {
      title: "Parlons de votre visibilité.",
      body: (
        <p>
          Les packs de contenus commencent à {content}, et la gestion des pubs
          est à {ads}, sans engagement. Tous les prix sont sur la{" "}
          <Link href={href(ROUTES.pricing)}>page Tarifs</Link>, et le détail des
          offres dans les{" "}
          <Link href={href(ROUTES.conditions)}>Conditions de vente</Link>.
        </p>
      ),
    },
  };
}
