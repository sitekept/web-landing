import Link from "next/link";
import { ROUTES } from "@/config/site";
import {
  DEPOSIT_RATE,
  SITE_DELIVERY_BUSINESS_DAYS,
  formatOfferPrice,
  formatPercent,
} from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { businessDays } from "./format";
import type { ServiceContent } from "./types";

/**
 * Page service « Site internet ». Contenu court, à compléter : voir la forme
 * attendue dans `types.ts`.
 */
export function getContent(locale: SiteLocale): ServiceContent {
  const href = linkLocalizer(locale);
  const days = businessDays(SITE_DELIVERY_BUSINESS_DAYS, locale);
  const price = formatOfferPrice("site", locale);
  const maintenance = formatOfferPrice("maintenance-essentiel", locale);
  const deposit = formatPercent(DEPOSIT_RATE, locale);

  if (locale === "en") {
    return {
      metaTitle: "Professional website design | Sitekept",
      metaDescription: `A 5-page professional website, delivered in ${days}, in your name and with no mandatory subscription. What is included, the price and the steps.`,
      h1: "Your website",
      lead: (
        <>
          <p>
            We design your website and put it online: 5 pages, built to be found
            on Google and read on a phone.
          </p>
          <p>
            It is delivered in {days}, and it belongs to you.
          </p>
        </>
      ),
      sections: [
        {
          id: "compris",
          title: "What is included",
          body: (
            <>
              <p>
                The website has 5 pages: home, services, about, contact and one
                page of your choice. If you are starting from scratch, these
                steps are included:
              </p>
              <ul>
                <li>help finding the domain name, paid by you and registered in your name;</li>
                <li>the logo;</li>
                <li>help with the art direction;</li>
                <li>the launch, all the way to production.</li>
              </ul>
              <p>
                Hosting is in your name. The host&apos;s free plan is often
                enough; otherwise, you pay for it.
              </p>
            </>
          ),
        },
      ],
      faq: [
        {
          question: "Do I own the website?",
          answer:
            "Yes. The website belongs to you: the domain name and the hosting are in your name, and the code repository is handed over to you.",
        },
        {
          question: "Can the website be changed after delivery?",
          answer: `We work with you during the ${days} of the build. After delivery, a change is quoted separately, or handled through optional maintenance, from ${maintenance}.`,
        },
      ],
      closing: {
        title: "Let's talk about your website.",
        body: (
          <p>
            The website is priced {price}: {deposit} when you order, the balance
            on delivery. All prices are on the{" "}
            <Link href={href(ROUTES.pricing)}>Pricing page</Link>, and the
            details of the offer in the{" "}
            <Link href={href(ROUTES.conditions)}>Terms of sale</Link>.
          </p>
        ),
      },
    };
  }

  return {
    metaTitle: "Création de site internet professionnel | Sitekept",
    metaDescription: `Un site internet professionnel de 5 pages, livré en ${days}, à votre nom et sans abonnement imposé. Ce qui est compris, le prix et les étapes.`,
    h1: "Votre site internet",
    lead: (
      <>
        <p>
          On conçoit votre site et on le met en ligne : 5 pages, pensées pour
          être trouvées sur Google et lues sur téléphone.
        </p>
        <p>
          Il est livré en {days}, et il vous appartient.
        </p>
      </>
    ),
    sections: [
      {
        id: "compris",
        title: "Ce qui est compris",
        body: (
          <>
            <p>
              Le site compte 5 pages : accueil, services, à propos, contact et
              une page de votre choix. Si vous partez de zéro, ces étapes sont
              comprises :
            </p>
            <ul>
              <li>
                l&apos;aide pour trouver le nom de domaine, payé par vous et
                enregistré à votre nom ;
              </li>
              <li>la création du logo ;</li>
              <li>l&apos;aide pour la direction artistique ;</li>
              <li>la mise en ligne, jusqu&apos;en production.</li>
            </ul>
            <p>
              L&apos;hébergement est à votre nom. L&apos;offre gratuite de
              l&apos;hébergeur suffit souvent ; sinon, il est payé par vous.
            </p>
          </>
        ),
      },
    ],
    faq: [
      {
        question: "Le site m'appartient-il ?",
        answer:
          "Oui. Le site vous appartient : le nom de domaine et l'hébergement sont à votre nom, et le dépôt du code vous est remis.",
      },
      {
        question: "Peut-on modifier le site après la livraison ?",
        answer: `Les échanges avec vous ont lieu pendant les ${days} de réalisation. Après la livraison, une modification se fait sur devis, ou dans le cadre d'une maintenance optionnelle, à partir de ${maintenance}.`,
      },
    ],
    closing: {
      title: "Parlons de votre site.",
      body: (
        <p>
          Le site internet est {price} : {deposit} à la commande, le solde à la
          livraison. Tous les prix sont sur la{" "}
          <Link href={href(ROUTES.pricing)}>page Tarifs</Link>, et le détail de
          l&apos;offre dans les{" "}
          <Link href={href(ROUTES.conditions)}>Conditions de vente</Link>.
        </p>
      ),
    },
  };
}
