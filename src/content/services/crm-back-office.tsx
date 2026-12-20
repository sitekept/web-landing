import Link from "next/link";
import { ROUTES } from "@/config/site";
import {
  DEPOSIT_RATE,
  SITE_CRM_DELIVERY_BUSINESS_DAYS,
  formatOfferPrice,
  formatPercent,
} from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { businessDays } from "./format";
import type { ServiceContent } from "./types";

/**
 * Page service « CRM / back-office ». Contenu court, à compléter : voir la
 * forme attendue dans `types.ts`.
 */
export function getContent(locale: SiteLocale): ServiceContent {
  const href = linkLocalizer(locale);
  const days = businessDays(SITE_CRM_DELIVERY_BUSINESS_DAYS, locale);
  const price = formatOfferPrice("site-crm", locale);
  const deposit = formatPercent(DEPOSIT_RATE, locale);

  if (locale === "en") {
    return {
      metaTitle: "Custom CRM and back office for your business | Sitekept",
      metaDescription: `A custom CRM connected to your website: contacts, requests, quotes, calendar, dashboard and email follow-ups. Delivered in ${days}; the code and the data are yours.`,
      h1: "Custom CRM and back office",
      lead: (
        <>
          <p>
            We build the CRM for your business, connected to your website:
            contacts, requests, quotes and appointments in one place.
          </p>
          <p>The code and the data belong to you.</p>
        </>
      ),
      sections: [
        {
          id: "modules",
          title: "The 6 modules included",
          body: (
            <>
              <ul>
                <li>contacts and leads;</li>
                <li>requests from the form;</li>
                <li>quotes;</li>
                <li>appointment calendar;</li>
                <li>dashboard;</li>
                <li>email follow-ups.</li>
              </ul>
              <p>
                Also included: a one-time import of your existing data (an Excel
                file, for example) and up to 3 user accounts. The website and its
                CRM are delivered in <strong>{days}</strong>.
              </p>
            </>
          ),
        },
      ],
      proof: {
        title: "Example: a request, from arrival to quote",
        body: (
          <p>
            A request sent from the website form lands in the CRM, attached to
            its contact record. You prepare the quote from that record, the
            appointment goes into the calendar, and an email follow-up is ready
            if the quote gets no answer.
          </p>
        ),
      },
      faq: [
        {
          question: "Who owns the code and the data?",
          answer: "You do. The code and the data of the CRM belong to you.",
        },
        {
          question: "Can a module be added?",
          answer:
            "Yes. You can swap any included module for another one. An extra module (stock, orders, invoices, etc.) is quoted separately.",
        },
      ],
      closing: {
        title: "Let's talk about your CRM.",
        body: (
          <p>
            The website with its built-in CRM costs {price}: {deposit} when you
            order, the balance on delivery. All prices are on the{" "}
            <Link href={href(ROUTES.pricing)}>Pricing page</Link>, and the
            details of the offer in the{" "}
            <Link href={href(ROUTES.conditions)}>Terms of sale</Link>.
          </p>
        ),
      },
    };
  }

  return {
    metaTitle: "CRM et back-office sur mesure pour votre activité | Sitekept",
    metaDescription: `Un CRM sur mesure relié à votre site : contacts, demandes, devis, agenda, tableau de bord et relances par mail. Livré en ${days}, le code et les données sont à vous.`,
    h1: "CRM et back-office sur mesure",
    lead: (
      <>
        <p>
          On construit le CRM de votre activité, relié à votre site : contacts,
          demandes, devis et rendez-vous au même endroit.
        </p>
        <p>Le code et les données vous appartiennent.</p>
      </>
    ),
    sections: [
      {
        id: "modules",
        title: "Les 6 modules compris",
        body: (
          <>
            <ul>
              <li>contacts et leads ;</li>
              <li>demandes du formulaire ;</li>
              <li>devis ;</li>
              <li>agenda des rendez-vous ;</li>
              <li>tableau de bord ;</li>
              <li>relances par mail.</li>
            </ul>
            <p>
              Sont compris aussi la reprise de vos données existantes, une seule
              fois (par exemple un fichier Excel), et jusqu&apos;à 3 comptes
              utilisateurs. Le site et son CRM sont livrés en{" "}
              <strong>{days}</strong>.
            </p>
          </>
        ),
      },
    ],
    proof: {
      title: "Exemple : une demande, de l'arrivée au devis",
      body: (
        <p>
          Une demande envoyée depuis le formulaire du site arrive dans le CRM,
          rattachée à sa fiche contact. Vous préparez le devis depuis cette
          fiche, le rendez-vous s&apos;inscrit dans l&apos;agenda, et une
          relance par mail est prête si le devis reste sans réponse.
        </p>
      ),
    },
    faq: [
      {
        question: "À qui appartiennent le code et les données ?",
        answer: "À vous. Le code et les données du CRM vous appartiennent.",
      },
      {
        question: "Peut-on ajouter un module ?",
        answer:
          "Oui. Vous pouvez échanger n'importe quel module compris contre un autre. Un module en plus (stocks, commandes, factures, etc.) est sur devis.",
      },
    ],
    closing: {
      title: "Parlons de votre CRM.",
      body: (
        <p>
          Le site avec son CRM intégré est à {price} : {deposit} à la commande,
          le solde à la livraison. Tous les prix sont sur la{" "}
          <Link href={href(ROUTES.pricing)}>page Tarifs</Link>, et le détail de
          l&apos;offre dans les{" "}
          <Link href={href(ROUTES.conditions)}>Conditions de vente</Link>.
        </p>
      ),
    },
  };
}
