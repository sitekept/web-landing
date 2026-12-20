import Link from "next/link";
import type { ReactNode } from "react";
import { ROUTES } from "@/config/site";
import {
  ANNUAL_DISCOUNT,
  DEPOSIT_RATE,
  OFFERS,
  formatEuro,
  formatOfferPrice,
  formatPercent,
} from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";

/**
 * Contenu de la page FAQ (`/faq`, `/en/faq`), classé par thème.
 *
 * `answer` est ce qui s'affiche (paragraphes, listes, liens) ; `answerText` est
 * la même réponse en texte brut, pour le JSON-LD `FAQPage` (un seul bloc pour
 * toute la page). Les deux doivent dire la même chose.
 *
 * Aucun prix ni délai écrit à la main : tout vient de `src/content/pricing.ts`.
 * Les `id` sont des ancres HTML, identiques en FR et en EN.
 *
 * Point de départ : les questions générales qui existaient déjà sur le site
 * (`faqItems` de `site-content.ts` et la FAQ de la page Tarifs), sans celles
 * qui annonçaient un délai ou un prix qui n'ont plus cours.
 */
export interface FaqItem {
  id: string;
  question: string;
  answer: ReactNode;
  answerText: string;
}

export interface FaqTheme {
  id: string;
  title: string;
  items: FaqItem[];
}

export interface FaqPageContent {
  metaTitle: string;
  metaDescription: string;
  h1: string;
  lead: string;
  themes: FaqTheme[];
}

/** Réponse faite d'un seul paragraphe, sans lien : texte et affichage identiques. */
function plain(id: string, question: string, text: string): FaqItem {
  return { id, question, answer: <p>{text}</p>, answerText: text };
}

function getFrenchContent(): FaqPageContent {
  const href = linkLocalizer("fr");
  const site = formatOfferPrice("site", "fr");
  const siteAmount = formatEuro(OFFERS.site.amountCents, "fr");
  const deposit = formatPercent(DEPOSIT_RATE, "fr");
  const discount = formatPercent(ANNUAL_DISCOUNT, "fr");

  return {
    metaTitle: "FAQ : prix, paiement, propriété du site | Sitekept",
    metaDescription:
      "Les réponses de Sitekept aux questions fréquentes : prix d'un site, paiement, abonnement, propriété du code, hébergement, mise en ligne et référencement.",
    h1: "Questions fréquentes",
    lead: "Prix, paiement, propriété du site, mise en ligne : les réponses aux questions qu'on nous pose le plus souvent.",
    themes: [
      {
        id: "prix-paiement",
        title: "Prix et paiement",
        items: [
          {
            id: "prix-site",
            question: "Combien coûte un site internet chez Sitekept ?",
            answer: (
              <p>
                Le site internet est {site}, en paiement unique. Les projets qui
                demandent des fonctionnalités spécifiques font l&apos;objet
                d&apos;un devis, établi selon la complexité technique. Tous les
                prix sont sur la{" "}
                <Link href={href(ROUTES.pricing)}>page Tarifs</Link>.
              </p>
            ),
            answerText: `Le site internet est ${site}, en paiement unique. Les projets qui demandent des fonctionnalités spécifiques font l'objet d'un devis, établi selon la complexité technique. Tous les prix sont sur la page Tarifs.`,
          },
          {
            id: "paiement",
            question: "Quelles sont les modalités de paiement ?",
            answer: (
              <p>
                Pour un site ou un CRM, vous réglez {deposit} à la commande,
                puis le solde à la livraison. Les abonnements sont payés au
                mois ; certains peuvent être payés à l&apos;année, avec{" "}
                {discount} de remise. Le détail est dans les{" "}
                <Link href={href(ROUTES.conditions)}>Conditions de vente</Link>.
              </p>
            ),
            answerText: `Pour un site ou un CRM, vous réglez ${deposit} à la commande, puis le solde à la livraison. Les abonnements sont payés au mois ; certains peuvent être payés à l'année, avec ${discount} de remise. Le détail est dans les Conditions de vente.`,
          },
          plain(
            "abonnement",
            "Est-ce qu'il y a un abonnement obligatoire ?",
            "Non. L'offre est pensée pour vendre un site, pas une dépendance. Les frais incompressibles comme l'hébergement ou le domaine peuvent exister selon le contexte, mais Sitekept n'impose pas un abonnement mensuel pour conserver votre site."
          ),
          plain(
            "besoin-complexe",
            "Que se passe-t-il si mon besoin est plus complexe ?",
            "Les besoins spécifiques (boutique en ligne, système de réservation, espace client, intégrations métier) sortent du cadre du site internet et font l'objet d'un devis sur mesure, chiffré selon la complexité technique réelle."
          ),
          plain(
            "qualite",
            `Un site à ${siteAmount} est-il de moins bonne qualité ?`,
            "Le prix vient de la méthode, pas d'un travail bâclé. On part de bases éprouvées et adaptées à chaque métier plutôt que de redessiner chaque écran depuis une page blanche. Ce qui n'est pas couvert, on le dit : la production éditoriale, les photos et les fonctionnalités sur mesure ne sont pas comprises dans ce tarif."
          ),
        ],
      },
      {
        id: "propriete-hebergement",
        title: "Propriété et hébergement",
        items: [
          plain(
            "propriete",
            "Le site m'appartient-il vraiment ?",
            "Oui. Le code est développé puis déposé sur un dépôt à votre nom, et les accès vous sont remis. Vous pouvez faire évoluer le site, changer de prestataire ou l'héberger ailleurs sans avoir à repartir de zéro."
          ),
          plain(
            "hebergement",
            "Faut-il payer l'hébergement en plus ?",
            "L'hébergement est à votre nom. L'offre gratuite de l'hébergeur suffit souvent ; sinon, il est payé par vous. Le nom de domaine est lui aussi payé par vous et enregistré à votre nom."
          ),
        ],
      },
      {
        id: "mise-en-ligne-visibilite",
        title: "Mise en ligne et visibilité",
        items: [
          plain(
            "mise-en-ligne",
            "Qui gère la mise en ligne ?",
            "Sitekept gère le déploiement, la configuration du domaine et la mise en ligne. Le but est que vous n'ayez pas à manipuler la partie technique."
          ),
          plain(
            "seo-geo",
            "Le site est-il vraiment pensé pour la visibilité SEO et GEO ?",
            "Oui. On structure les pages pour charger vite, être claires pour Google et rester faciles à citer dans les interfaces IA."
          ),
        ],
      },
    ],
  };
}

function getEnglishContent(): FaqPageContent {
  const href = linkLocalizer("en");
  const site = formatOfferPrice("site", "en");
  const siteAmount = formatEuro(OFFERS.site.amountCents, "en");
  const deposit = formatPercent(DEPOSIT_RATE, "en");
  const discount = formatPercent(ANNUAL_DISCOUNT, "en");

  return {
    metaTitle: "FAQ: pricing, payment, website ownership | Sitekept",
    metaDescription:
      "Sitekept's answers to frequently asked questions: website pricing, payment, subscription, code ownership, hosting, launch and search visibility.",
    h1: "Frequently asked questions",
    lead: "Pricing, payment, website ownership, launch: answers to the questions we are asked most often.",
    themes: [
      {
        id: "prix-paiement",
        title: "Pricing and payment",
        items: [
          {
            id: "prix-site",
            question: "How much does a website cost at Sitekept?",
            answer: (
              <p>
                The website is priced {site}, as a one-time payment. Projects
                that require specific features are quoted individually, based
                on their technical complexity. All prices are on the{" "}
                <Link href={href(ROUTES.pricing)}>Pricing page</Link>.
              </p>
            ),
            answerText: `The website is priced ${site}, as a one-time payment. Projects that require specific features are quoted individually, based on their technical complexity. All prices are on the Pricing page.`,
          },
          {
            id: "paiement",
            question: "How does payment work?",
            answer: (
              <p>
                For a website or a CRM, you pay {deposit} when you order, then
                the balance on delivery. Subscriptions are paid monthly; some
                can be paid yearly, with a {discount} discount. The details are
                in the <Link href={href(ROUTES.conditions)}>Terms of sale</Link>.
              </p>
            ),
            answerText: `For a website or a CRM, you pay ${deposit} when you order, then the balance on delivery. Subscriptions are paid monthly; some can be paid yearly, with a ${discount} discount. The details are in the Terms of sale.`,
          },
          plain(
            "abonnement",
            "Is a subscription mandatory?",
            "No. The offer is designed to sell a website, not a dependency. Unavoidable costs such as hosting or the domain name may apply depending on the context, but Sitekept doesn't require a monthly subscription to keep your website."
          ),
          plain(
            "besoin-complexe",
            "What if my needs are more complex?",
            "Specific needs (an online store, a booking system, a client portal, industry-specific integrations) fall outside the scope of the website offer and are quoted separately, based on their actual technical complexity."
          ),
          plain(
            "qualite",
            `Is a ${siteAmount} website lower in quality?`,
            "The price comes from the method, not from cutting corners. We start from proven foundations adapted to each trade rather than redesigning every screen from a blank page. Where we cover less, we say so: content production, photos and custom features are not included in this price."
          ),
        ],
      },
      {
        id: "propriete-hebergement",
        title: "Ownership and hosting",
        items: [
          plain(
            "propriete",
            "Do I really own the website?",
            "Yes. The code is developed and then placed in a repository in your name, and the access credentials are handed over to you. You can update the website, switch providers or host it elsewhere without having to start from scratch."
          ),
          plain(
            "hebergement",
            "Do I have to pay extra for hosting?",
            "Hosting is in your name. The host's free plan is often enough; otherwise, you pay for it. The domain name is also paid by you and registered in your name."
          ),
        ],
      },
      {
        id: "mise-en-ligne-visibilite",
        title: "Launch and visibility",
        items: [
          plain(
            "mise-en-ligne",
            "Who handles the launch?",
            "Sitekept handles deployment, domain name configuration and the launch. The goal is that you never have to deal with the technical side."
          ),
          plain(
            "seo-geo",
            "Is the website really designed for SEO and GEO visibility?",
            "Yes. We structure pages to load fast, be clear to Google and stay easy to cite in AI interfaces."
          ),
        ],
      },
    ],
  };
}

export function getFaqContent(locale: SiteLocale): FaqPageContent {
  return locale === "en" ? getEnglishContent() : getFrenchContent();
}

/** Les thèmes seuls, pour qui n'a pas besoin des textes d'en-tête. */
export function getFaqThemes(locale: SiteLocale): FaqTheme[] {
  return getFaqContent(locale).themes;
}
