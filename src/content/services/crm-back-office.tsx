import Link from "next/link";
import { CrmCaptures } from "@/components/site/services/crm";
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
 * Page service « CRM / back-office ».
 *
 * Le contenu de l'offre (6 modules, échange d'un module, reprise des données,
 * 3 comptes, sous-domaine, délai) reprend la section `site-crm` des conditions
 * de vente, sans rien y ajouter. Les prix et le délai viennent de `pricing.ts`.
 * La preuve est une série d'écrans d'exemple dessinés en HTML
 * (`src/components/site/services/crm/`), avec des données fictives.
 *
 * Liens internes dans les paragraphes : 3, pas plus (site internet,
 * maintenance, IA et automatisation). Les liens du bloc de fin sont à part.
 */
export function getContent(locale: SiteLocale): ServiceContent {
  const href = linkLocalizer(locale);
  const days = businessDays(SITE_CRM_DELIVERY_BUSINESS_DAYS, locale);
  const price = formatOfferPrice("site-crm", locale);
  const deposit = formatPercent(DEPOSIT_RATE, locale);
  const sitePath = href(ROUTES.services["site-internet"]);
  const aiPath = href(ROUTES.services["ia-automatisation"]);
  const maintenancePath = href(`${ROUTES.conditions}#maintenance`);
  const offerTermsPath = href(`${ROUTES.conditions}#site-crm`);

  if (locale === "en") {
    return {
      metaTitle: "Custom CRM and back office for your business | Sitekept",
      metaDescription: `A custom CRM connected to your website: contacts, requests, quotes, calendar and email follow-ups. Delivered in ${days}; code and data are yours.`,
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
          id: "probleme",
          title: "Excel, emails, WhatsApp: everything is scattered",
          body: (
            <>
              <p>
                A CRM is where you follow each customer, from the first request
                to the end. Without one, that follow-up is often split between
                an Excel file, an inbox and WhatsApp conversations.
              </p>
              <p>
                It holds, until the day a request slips through. You may
                recognise one of these situations:
              </p>
              <ul>
                <li>
                  requests come in through several channels, and no one knows
                  who has replied;
                </li>
                <li>
                  the same customer is copied into a spreadsheet, a calendar and
                  an inbox;
                </li>
                <li>
                  to find out where a quote stands, you have to ask someone.
                </li>
              </ul>
              <p>
                We build the tool that brings it all together, with your steps
                and your words.
              </p>
            </>
          ),
        },
        {
          id: "modules",
          title: "The 6 modules included",
          body: (
            <>
              <p>
                The CRM is connected to{" "}
                <Link href={sitePath}>your website</Link> and comes with 6
                modules:
              </p>
              <ul>
                <li>
                  <strong>Contacts and leads</strong>: one record per person,
                  with their requests and their quotes.
                </li>
                <li>
                  <strong>Form requests</strong>: each request sent from the
                  website has its own page and its status.
                </li>
                <li>
                  <strong>Quotes</strong>: they are prepared and tracked in the
                  tool, linked to the original request.
                </li>
                <li>
                  <strong>Appointment calendar</strong>: what is booked and what
                  is still free, without opening another program.
                </li>
                <li>
                  <strong>Dashboard</strong>: what is waiting for a reply, at a
                  glance.
                </li>
                <li>
                  <strong>Email follow-ups</strong>: to get back to a customer
                  when a quote gets no answer.
                </li>
              </ul>
            </>
          ),
        },
        {
          id: "sur-mesure",
          title: "A tool cut to fit your trade",
          body: (
            <>
              <p>
                These 6 modules are a starting point. You can swap any included
                module for another one, and an extra module (stock, orders,
                invoices, etc.) is quoted separately.
              </p>
              <p>Needs change from one trade to the next:</p>
              <ul>
                <li>
                  in short-term rental or events, you track date requests,
                  quotes and appointments;
                </li>
                <li>in a brokerage firm, ongoing files and follow-ups;</li>
                <li>in a shop, stock and orders.</li>
              </ul>
              <p>
                It all starts with a call. To prepare for it, have at hand the
                tools you use today (even an Excel file), a customer&apos;s
                journey from the request to the end, the people who will use the
                tool, and what wastes the most of your time.
              </p>
            </>
          ),
        },
        {
          id: "livraison",
          title: "What is included, and the timeline",
          body: (
            <>
              <p>
                The website and its CRM are delivered in <strong>{days}</strong>
                . We work with you while it is being built; after delivery,
                changes are quoted separately.
              </p>
              <p>Also included:</p>
              <ul>
                <li>
                  a one-time import of your existing data (for example an Excel
                  file);
                </li>
                <li>up to 3 user accounts.</li>
              </ul>
              <p>
                The CRM normally sits on a subdomain of your website; a
                different domain is at your expense. After that,{" "}
                <Link href={maintenancePath}>optional maintenance</Link> covers
                the CRM in its Pro and Premium plans.
              </p>
            </>
          ),
        },
        {
          id: "propriete",
          title: "The code and the data are yours",
          body: (
            <>
              <p>
                The CRM&apos;s code and the data it holds belong to you. Your
                contacts, your requests and your quotes remain yours.
              </p>
              <p>
                Subscription software has its own screens, and it is up to you
                to adapt. Here, we start from the way you work: the steps, the
                words and the screens are yours. And if an off-the-shelf tool is
                enough for you, we will tell you.
              </p>
            </>
          ),
        },
        {
          id: "ia",
          title: "Data in one place, ready for AI",
          body: (
            <>
              <p>
                Once contacts, requests and quotes are in one place, we can{" "}
                <Link href={aiPath}>plug AI into your tools</Link>. It can then
                help sort requests, follow up and prepare replies.
              </p>
              <p>That is a separate project, quoted after a call.</p>
            </>
          ),
        },
      ],
      proof: {
        title: "What a CRM looks like: a rental and events example",
        body: (
          <>
            <p>
              Here are three screens of a CRM for a short-term rental and events
              business: the dashboard, the request list and a quote. They were
              drawn for this page, with fictional data.
            </p>
            <CrmCaptures locale={locale} />
          </>
        ),
      },
      faq: [
        {
          question: "What is a CRM for?",
          answer:
            "A CRM is where you follow each customer, from the first request to the end. It brings contacts, requests, quotes and appointments together, instead of leaving them across an Excel file, emails and WhatsApp. Everyone sees what is waiting for a reply.",
        },
        {
          question: "Who owns the code and the data?",
          answer:
            "You do. The CRM's code and the data it holds belong to you. The CRM normally sits on a subdomain of your website; a different domain is at your expense.",
        },
        {
          question: "Can our existing data be carried over?",
          answer:
            "Yes. The import of your existing data, for example an Excel file, is included in the offer. It is done once.",
        },
        {
          question: "Can a module be added or changed?",
          answer:
            "Yes. You can swap any included module for another one. An extra module (stock, orders, invoices, etc.) is quoted separately.",
        },
        {
          question: "How long does it take to deliver the CRM?",
          answer: `The website and its CRM are delivered in ${days}. We work with you while it is being built. After delivery, changes are quoted separately.`,
        },
        {
          question: "How is it different from subscription CRM software?",
          answer:
            "Subscription software is ready straight away, with its own screens: it is up to you to adapt to it. Here, we start from the way you work, and the code and the data belong to you. If an off-the-shelf tool is enough for you, we will tell you.",
        },
      ],
      closing: {
        title: "Let's talk about your CRM.",
        body: (
          <p>
            The website with its built-in CRM costs {price}: {deposit} when you
            order, the balance on delivery. Every price is in{" "}
            <Link href={href(ROUTES.pricing)}>the pricing grid</Link>, and the
            details of the offer in the{" "}
            <Link href={offerTermsPath}>Terms of sale</Link>.
          </p>
        ),
      },
    };
  }

  return {
    metaTitle: "CRM et back-office sur mesure pour votre activité | Sitekept",
    metaDescription: `CRM sur mesure relié à votre site : contacts, demandes, devis, agenda et relances par mail. Livré en ${days}, le code et les données sont à vous.`,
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
        id: "probleme",
        title: "Excel, mails, WhatsApp : tout est éparpillé",
        body: (
          <>
            <p>
              Un CRM, c&apos;est l&apos;endroit où vous suivez chaque client, de
              la première demande jusqu&apos;à la fin. Sans lui, ce suivi se
              partage souvent entre un fichier Excel, une boîte mail et des
              conversations WhatsApp.
            </p>
            <p>
              Ça tient, jusqu&apos;au jour où une demande passe à la trappe.
              Vous êtes peut-être dans l&apos;un de ces cas :
            </p>
            <ul>
              <li>
                les demandes arrivent par plusieurs canaux, et personne ne sait
                qui a répondu ;
              </li>
              <li>
                le même client est recopié dans un tableur, un agenda et une
                boîte mail ;
              </li>
              <li>
                pour savoir où en est un devis, il faut demander à
                quelqu&apos;un.
              </li>
            </ul>
            <p>
              On construit l&apos;outil qui rassemble tout cela, avec vos étapes
              et vos mots.
            </p>
          </>
        ),
      },
      {
        id: "modules",
        title: "Les 6 modules compris",
        body: (
          <>
            <p>
              Le CRM est relié à{" "}
              <Link href={sitePath}>votre site internet</Link> et livré avec 6
              modules :
            </p>
            <ul>
              <li>
                <strong>Contacts et leads</strong> : une fiche par personne,
                avec ses demandes et ses devis.
              </li>
              <li>
                <strong>Demandes du formulaire</strong> : chaque demande envoyée
                depuis le site a sa fiche et son statut.
              </li>
              <li>
                <strong>Devis</strong> : ils se préparent et se suivent dans
                l&apos;outil, rattachés à la demande de départ.
              </li>
              <li>
                <strong>Agenda des rendez-vous</strong> : ce qui est pris et ce
                qui reste libre, sans ouvrir un autre logiciel.
              </li>
              <li>
                <strong>Tableau de bord</strong> : ce qui attend une réponse,
                visible d&apos;un coup d&apos;œil.
              </li>
              <li>
                <strong>Relances par mail</strong> : pour revenir vers un client
                quand un devis reste sans réponse.
              </li>
            </ul>
          </>
        ),
      },
      {
        id: "sur-mesure",
        title: "Un outil taillé pour votre métier",
        body: (
          <>
            <p>
              Ces 6 modules sont un point de départ. Vous pouvez échanger
              n&apos;importe quel module compris contre un autre, et un module
              en plus (stocks, commandes, factures, etc.) est sur devis.
            </p>
            <p>Le besoin change d&apos;un métier à l&apos;autre :</p>
            <ul>
              <li>
                en location courte durée ou en événementiel, on suit les
                demandes de dates, les devis et les rendez-vous ;
              </li>
              <li>
                dans un cabinet de courtage, les dossiers en cours et les
                relances ;
              </li>
              <li>dans un commerce, les stocks et les commandes.</li>
            </ul>
            <p>
              Tout part d&apos;un appel. Pour le préparer, ayez sous la main les
              outils que vous utilisez aujourd&apos;hui (même un fichier Excel),
              le parcours d&apos;un client de la demande à la fin, les personnes
              qui se serviront de l&apos;outil et ce qui vous fait perdre le
              plus de temps.
            </p>
          </>
        ),
      },
      {
        id: "livraison",
        title: "Ce qui est compris, et le délai",
        body: (
          <>
            <p>
              Le site et son CRM sont livrés en <strong>{days}</strong>. Les
              échanges avec vous ont lieu pendant la réalisation ; après la
              livraison, les modifications sont sur devis.
            </p>
            <p>Sont compris aussi :</p>
            <ul>
              <li>
                la reprise de vos données existantes, une seule fois (par
                exemple un fichier Excel) ;
              </li>
              <li>jusqu&apos;à 3 comptes utilisateurs.</li>
            </ul>
            <p>
              Le CRM est en principe installé sur un sous-domaine de votre site
              ; un autre domaine est à votre charge. Pour la suite, la{" "}
              <Link href={maintenancePath}>maintenance optionnelle</Link> couvre
              le CRM dans ses formules Pro et Premium.
            </p>
          </>
        ),
      },
      {
        id: "propriete",
        title: "Le code et les données sont à vous",
        body: (
          <>
            <p>
              Le code du CRM et les données qu&apos;il contient vous
              appartiennent. Vos contacts, vos demandes et vos devis restent les
              vôtres.
            </p>
            <p>
              Un logiciel en abonnement a ses propres écrans, et c&apos;est à
              vous de vous y adapter. Ici, on part de votre façon de travailler
              : les étapes, les mots et les écrans sont les vôtres. Et si un
              outil du marché vous suffit, on vous le dit.
            </p>
          </>
        ),
      },
      {
        id: "ia",
        title: "Des données réunies, prêtes pour l'IA",
        body: (
          <>
            <p>
              Une fois les contacts, les demandes et les devis au même endroit,
              on peut{" "}
              <Link href={aiPath}>brancher l&apos;IA sur vos outils</Link>. Elle
              peut alors aider à trier les demandes, à relancer et à préparer
              des réponses.
            </p>
            <p>C&apos;est un projet à part, sur devis après un appel.</p>
          </>
        ),
      },
    ],
    proof: {
      title: "À quoi ressemble un CRM : un exemple en location et événementiel",
      body: (
        <>
          <p>
            Voici trois écrans d&apos;un CRM pour une activité de location
            courte durée et d&apos;événementiel : le tableau de bord, la liste
            des demandes et un devis. Ils sont dessinés pour cette page, avec
            des données fictives.
          </p>
          <CrmCaptures locale={locale} />
        </>
      ),
    },
    faq: [
      {
        question: "À quoi sert un CRM ?",
        answer:
          "Un CRM est l'endroit où vous suivez chaque client, de la première demande jusqu'à la fin. Il réunit les contacts, les demandes, les devis et les rendez-vous, au lieu de les laisser entre un fichier Excel, des mails et WhatsApp. Chacun voit ce qui attend une réponse.",
      },
      {
        question: "À qui appartiennent le code et les données ?",
        answer:
          "À vous. Le code du CRM et les données qu'il contient vous appartiennent. Le CRM est en principe installé sur un sous-domaine de votre site ; un autre domaine est à votre charge.",
      },
      {
        question: "Peut-on reprendre les données existantes ?",
        answer:
          "Oui. La reprise de vos données existantes, par exemple un fichier Excel, est comprise dans l'offre. Elle a lieu une seule fois.",
      },
      {
        question: "Peut-on ajouter ou changer un module ?",
        answer:
          "Oui. Vous pouvez échanger n'importe quel module compris contre un autre. Un module en plus (stocks, commandes, factures, etc.) est sur devis.",
      },
      {
        question: "En combien de temps le CRM est-il livré ?",
        answer: `Le site et son CRM sont livrés en ${days}. Les échanges avec vous ont lieu pendant la réalisation. Après la livraison, les modifications sont sur devis.`,
      },
      {
        question: "Quelle différence avec un logiciel de CRM en abonnement ?",
        answer:
          "Un logiciel en abonnement est prêt tout de suite, avec ses propres écrans : c'est à vous de vous y adapter. Ici, on part de votre façon de travailler, et le code comme les données vous appartiennent. Si un outil du marché vous suffit, on vous le dit.",
      },
    ],
    closing: {
      title: "Parlons de votre CRM.",
      body: (
        <p>
          Le site avec son CRM intégré est à {price} : {deposit} à la commande,
          le solde à la livraison. Chaque prix figure dans{" "}
          <Link href={href(ROUTES.pricing)}>la grille tarifaire</Link>, et le détail de
          l&apos;offre dans les{" "}
          <Link href={offerTermsPath}>Conditions de vente</Link>.
        </p>
      ),
    },
  };
}
