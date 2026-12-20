import { ROUTES } from "@/config/site";
import { article, conditions, link } from "./build";
import type { FaqThemeDefinition } from "./types";

/**
 * Thèmes « Maintenance » et « Ce qui vous appartient ». Source : les
 * Conditions de vente et les pages service, qui en reprennent le texte.
 */

const SITE = ROUTES.services["site-internet"];
const CRM = ROUTES.services["crm-back-office"];

export const maintenanceTheme: FaqThemeDefinition = {
  id: "maintenance",
  title: { fr: "Maintenance", en: "Maintenance" },
  items: [
    {
      id: "formules",
      fr: (f) => ({
        q: "Que comprennent les formules de maintenance ?",
        a: [
          [
            `Trois formules au choix. Essentiel (${f.maintenanceEssentiel}) : 1 modification par mois et un contrôle du site, sans la maintenance du CRM. Pro (${f.maintenancePro}) : 3 modifications par mois, des sauvegardes, la maintenance du CRM avec une modification du CRM par mois, et un rapport mensuel. Premium (${f.maintenancePremium}) : jusqu'à 5 modifications par mois, la maintenance du CRM avec des améliorations possibles validées au préalable, une réponse prioritaire et un rapport mensuel ; un nouveau module est sur devis. Le texte complet est dans les `,
            link("conditions de la maintenance", conditions("maintenance")),
            ".",
          ],
        ],
      }),
      en: (f) => ({
        q: "What do the maintenance plans include?",
        a: [
          [
            `Three plans to choose from. Essential (${f.maintenanceEssentiel}): 1 change per month and a website check, without CRM maintenance. Pro (${f.maintenancePro}): 3 changes per month, backups, CRM maintenance with one CRM change per month, and a monthly report. Premium (${f.maintenancePremium}): up to 5 changes per month, CRM maintenance with possible improvements approved in advance, priority response and a monthly report; a new module is quoted separately. The full text is in the `,
            link("maintenance terms", conditions("maintenance")),
            ".",
          ],
        ],
      }),
    },
    {
      id: "modification",
      fr: () => ({
        q: "Qu'est-ce qu'« une modification » ?",
        a: [
          [
            "Une modification, c'est un changement sur une page existante : un texte, une image, un prix, un horaire. Une nouvelle page ou une nouvelle fonctionnalité est sur devis. Les modifications non utilisées dans le mois sont perdues : elles ne se reportent pas sur le mois suivant. La maintenance fait partie de ",
            link("ce que vous pouvez ajouter ensuite", `${SITE}#options`),
            " à votre site.",
          ],
        ],
      }),
      en: () => ({
        q: "What counts as “a change”?",
        a: [
          [
            "A change means an edit to an existing page: a text, an image, a price, opening hours. A new page or a new feature is quoted separately. Changes not used within the month are lost: they do not carry over to the next month. Maintenance is one of the things ",
            link("you can add next", `${SITE}#options`),
            " to your website.",
          ],
        ],
      }),
    },
    {
      id: "obligatoire",
      fr: () => ({
        q: "La maintenance est-elle obligatoire ?",
        a: [
          [
            "Non, elle est optionnelle. Elle est sans engagement et résiliable chaque mois, sauf si vous avez choisi le paiement annuel. Sans maintenance, le site reste à vous ; toute modification après la livraison est simplement sur devis. Sur ce choix, lisez ",
            link(
              "posséder son site sans abonnement",
              article("posseder-son-site-sans-abonnement")
            ),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "Is maintenance mandatory?",
        a: [
          [
            "No, it is optional. It has no commitment and can be cancelled each month, unless you chose annual payment. Without maintenance, the website remains yours; any change after delivery is simply quoted separately. On this choice, read ",
            link(
              "owning your website without a subscription",
              article("posseder-son-site-sans-abonnement")
            ),
            ".",
          ],
        ],
      }),
    },
  ],
};

export const ownershipTheme: FaqThemeDefinition = {
  id: "propriete",
  title: { fr: "Ce qui vous appartient", en: "What belongs to you" },
  items: [
    {
      id: "site",
      fr: () => ({
        q: "Le site m'appartient-il vraiment ?",
        a: [
          [
            "Oui. Le nom de domaine et l'hébergement sont à votre nom, et le code est déposé sur un dépôt à votre nom, dont les accès vous sont remis. Vous pouvez faire évoluer le site, changer de prestataire ou l'héberger ailleurs sans repartir de zéro. Sur ce que cela change, lisez ",
            link(
              "pourquoi avoir un site qui vous appartient à 100 % change tout",
              article(
                "pourquoi-avoir-un-site-qui-nous-appartient-a-100-change-tout"
              )
            ),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "Do I really own the website?",
        a: [
          [
            "Yes. The domain name and the hosting are in your name, and the code is placed in a repository in your name, with the access handed over to you. You can develop the website further, switch providers or host it elsewhere without starting from scratch. On what this changes, read ",
            link(
              "what owning your website outright changes",
              article(
                "pourquoi-avoir-un-site-qui-nous-appartient-a-100-change-tout"
              )
            ),
            ".",
          ],
        ],
      }),
    },
    {
      id: "nom-de-domaine",
      fr: () => ({
        q: "Le nom de domaine est-il inclus ?",
        a: [
          [
            "Le nom de domaine est payé par vous et enregistré à votre nom : vous en restez titulaire, quel que soit votre prestataire. Ce qui est compris, c'est l'aide pour le trouver et les démarches d'achat. Ces points sont écrits dans les ",
            link(
              "conditions de vente, partie site internet",
              conditions("site-internet")
            ),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "Is the domain name included?",
        a: [
          [
            "The domain name is paid for by you and registered in your name: you remain its holder, whoever your provider is. What is included is help finding it and handling the purchase. These points are written in the ",
            link("terms of sale, website section", conditions("site-internet")),
            ".",
          ],
        ],
      }),
    },
    {
      id: "hebergement",
      fr: () => ({
        q: "Faut-il payer l'hébergement en plus ?",
        a: [
          [
            "L'hébergement est à votre nom. L'offre gratuite de l'hébergeur suffit souvent ; sinon, il est payé par vous. On s'occupe de la mise en ligne, jusqu'en production : voir ",
            link("ce que comprend le site", `${SITE}#compris`),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "Does hosting cost extra?",
        a: [
          [
            "Hosting is in your name. The host's free plan is often enough; if not, you pay for it. We take care of putting the site live, all the way to production: see ",
            link("what the website includes", `${SITE}#compris`),
            ".",
          ],
        ],
      }),
    },
    {
      id: "livraison",
      fr: () => ({
        q: "Que reçoit-on à la livraison ?",
        a: [
          [
            "Vous avez en main le site en ligne, en production, sur votre nom de domaine ; le nom de domaine, enregistré à votre nom ; l'hébergement, sur un compte à votre nom ; le dépôt du code, remis avec ses accès ; et votre logo, s'il a été créé avec le site. L'article ",
            link(
              "comment se passe la livraison d'un site web chez Sitekept",
              article("comment-se-passe-la-livraison-d-un-site-web-chez-sitekept")
            ),
            " raconte les étapes.",
          ],
        ],
      }),
      en: () => ({
        q: "What do you receive on delivery?",
        a: [
          [
            "You hold the website live, in production, on your domain name; the domain name, registered in your name; the hosting, on an account in your name; the code repository, handed over with its access; and your logo, if it was designed with the website. The article ",
            link(
              "how website delivery works at Sitekept",
              article("comment-se-passe-la-livraison-d-un-site-web-chez-sitekept")
            ),
            " walks through the steps.",
          ],
        ],
      }),
    },
    {
      id: "changer-prestataire",
      fr: () => ({
        q: "Peut-on changer de prestataire après la livraison ?",
        a: [
          [
            "Oui. Les comptes sont à votre nom et le code vous est remis : un autre prestataire peut reprendre le site sans repartir de zéro. Si votre site actuel est encore entre les mains d'un prestataire, ce guide explique ",
            link(
              "comment récupérer son site web",
              article("recuperer-son-site-web-chez-un-prestataire")
            ),
            ", dans quel ordre et quoi réclamer.",
          ],
        ],
      }),
      en: () => ({
        q: "Can you switch providers after delivery?",
        a: [
          [
            "Yes. The accounts are in your name and the code is handed over to you: another provider can take over the website without starting from scratch. If your current website is still in a provider's hands, this guide explains ",
            link(
              "how to get your website back",
              article("recuperer-son-site-web-chez-un-prestataire")
            ),
            ", in what order and what to ask for.",
          ],
        ],
      }),
    },
    {
      id: "crm-reseaux-pubs",
      fr: () => ({
        q: "À qui appartiennent le CRM, les pages sociales et les comptes publicitaires ?",
        a: [
          [
            "À vous. ",
            link("Le code du CRM et ses données", `${CRM}#propriete`),
            " vous appartiennent : vos contacts, vos demandes et vos devis restent les vôtres. ",
            link("Les comptes pub restent à votre nom", conditions("pubs")),
            ", et vous payez les plateformes en direct. Les pages sociales sont vos pages : l'automatisation des réseaux crée vos pages Facebook, Instagram et TikTok, et les packs de contenus comprennent la création de vos pages, offerte.",
          ],
        ],
      }),
      en: () => ({
        q: "Who owns the CRM, the social pages and the ad accounts?",
        a: [
          [
            "You do. ",
            link("The CRM's code and its data", `${CRM}#propriete`),
            " belong to you: your contacts, your requests and your quotes remain yours. ",
            link("The ad accounts stay in your name", conditions("pubs")),
            ", and you pay the platforms directly. The social pages are your pages: social media automation sets up your Facebook, Instagram and TikTok pages, and the content packs include creating your pages, free of charge.",
          ],
        ],
      }),
    },
  ],
};
