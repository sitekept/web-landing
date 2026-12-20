import { ROUTES } from "@/config/site";
import { article, conditions, link } from "./build";
import type { FaqThemeDefinition } from "./types";

/**
 * Thèmes « Site internet » et « CRM et back-office ». Les pages service ont
 * leurs propres questions : celles-ci sont formulées autrement et renvoient
 * vers elles.
 */

const SITE = ROUTES.services["site-internet"];
const CRM = ROUTES.services["crm-back-office"];

export const siteTheme: FaqThemeDefinition = {
  id: "site-internet",
  title: { fr: "Site internet", en: "Website" },
  items: [
    {
      id: "prix",
      fr: (f) => ({
        q: "Combien coûte un site internet chez Sitekept ?",
        a: [
          [
            `Le site internet est proposé ${f.site}, en paiement unique : ${f.deposit} à la commande, le solde à la livraison. Les projets qui demandent des fonctionnalités spécifiques font l'objet d'un devis, établi selon la complexité technique. Les prix de chaque offre sont réunis dans `,
            link("la liste complète des prix", ROUTES.pricing),
            ".",
          ],
        ],
      }),
      en: (f) => ({
        q: "How much does a website cost at Sitekept?",
        a: [
          [
            `The website is priced ${f.site}, as a one-time payment: ${f.deposit} when you order, the balance on delivery. Projects that need specific features are quoted individually, based on their technical complexity. Every offer's price is gathered in `,
            link("the complete price list", ROUTES.pricing),
            ".",
          ],
        ],
      }),
    },
    {
      id: "contenu",
      fr: () => ({
        q: "Que comprend le site internet ?",
        a: [
          [
            "Le site compte 5 pages : accueil, services, à propos, contact et une page de votre choix. Si vous partez de zéro, sont aussi compris l'aide pour trouver le nom de domaine et les démarches d'achat, la création du logo, l'aide pour la direction artistique et la mise en ligne, jusqu'en production. Le détail figure dans les ",
            link("conditions de vente du site internet", conditions("site-internet")),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "What does the website include?",
        a: [
          [
            "The website has 5 pages: home, services, about, contact and one page of your choice. If you are starting from scratch, it also includes help finding a domain name and handling its purchase, designing the logo, help with the art direction and putting the site live, all the way to production. The details are in the ",
            link("terms of sale for the website", conditions("site-internet")),
            ".",
          ],
        ],
      }),
    },
    {
      id: "pourquoi-un-site",
      fr: () => ({
        q: "Pourquoi avoir un site à son nom plutôt qu'une simple page sur un réseau social ?",
        a: [
          [
            "Une page sur un réseau social ou une fiche dans un annuaire restent chez quelqu'un d'autre : les règles peuvent y changer sans votre avis. Un site à votre nom vous appartient, avec votre adresse, votre logo et vos mots. Un client qui hésite y trouve vos services, vos coordonnées et de quoi se décider. C'est aussi lui qui reçoit les visiteurs venus des réseaux et des publicités : la page ",
            link("création de site internet", `${SITE}#pourquoi`),
            " détaille ce qu'il apporte.",
          ],
        ],
      }),
      en: () => ({
        q: "Why have a website in your own name rather than just a page on a social network?",
        a: [
          [
            "A page on a social network or a listing in a directory stays on someone else's platform: the rules there can change without asking you. A website in your name belongs to you, with your address, your logo and your words. A customer who is hesitating finds your services, your contact details and what they need to decide. It is also where visitors from social media and ads land: the ",
            link("website design", `${SITE}#pourquoi`),
            " page explains what it brings.",
          ],
        ],
      }),
    },
    {
      id: "qualite",
      fr: (f) => ({
        q: `Un site à partir de ${f.siteAmount} est-il de moins bonne qualité ?`,
        a: [
          [
            "Le prix vient de la méthode, pas d'un travail bâclé. On part de bases éprouvées et adaptées à chaque métier plutôt que de redessiner chaque écran depuis une page blanche. Ce qui n'est pas couvert, on le dit : la production éditoriale, les photos et les fonctionnalités sur mesure ne sont pas comprises dans ce tarif. Pour juger sur pièces, regardez ",
            link("les réalisations", ROUTES.work),
            ".",
          ],
        ],
      }),
      en: (f) => ({
        q: `Is a website from ${f.siteAmount} lower in quality?`,
        a: [
          [
            "The price comes from the method, not from cutting corners. We start from proven foundations adapted to each trade rather than redesigning every screen from a blank page. Where we cover less, we say so: content production, photos and custom features are not included in this price. To judge for yourself, take a look at ",
            link("a few of our projects", ROUTES.work),
            ".",
          ],
        ],
      }),
    },
    {
      id: "besoin-complexe",
      fr: () => ({
        q: "Que se passe-t-il si le besoin est plus complexe ?",
        a: [
          [
            "Les besoins spécifiques (boutique en ligne, système de réservation, espace client, intégrations métier) sortent du cadre du site internet de 5 pages. Ils font l'objet d'un devis sur mesure, chiffré selon la complexité technique réelle. Le plus simple est de ",
            link("réserver un appel", ROUTES.book),
            " : on vous dit ce qui entre dans l'offre et ce qui demande un devis.",
          ],
        ],
      }),
      en: () => ({
        q: "What if the project is more complex?",
        a: [
          [
            "Specific needs (an online store, a booking system, a client portal, industry-specific integrations) fall outside the scope of the 5-page website. They are quoted separately, based on their actual technical complexity. The simplest way forward is to ",
            link("book a call", ROUTES.book),
            ": we tell you what fits the offer and what needs a quote.",
          ],
        ],
      }),
    },
    {
      id: "3d",
      fr: (f) => ({
        q: "Peut-on ajouter de la 3D au site ?",
        a: [
          [
            `Oui. La 3D immersive coûte ${f.threeD}. Chaque page en 3D compte au maximum 3 modèles 3D et 5 animations entre eux, comme le précisent les `,
            link("conditions de la 3D immersive", conditions("3d")),
            ".",
          ],
        ],
      }),
      en: (f) => ({
        q: "Can 3D be added to the website?",
        a: [
          [
            `Yes. Immersive 3D costs ${f.threeD}. Each 3D page has up to three 3D models and five animations between them, as set out in the `,
            link("terms for immersive 3D", conditions("3d")),
            ".",
          ],
        ],
      }),
    },
    {
      id: "mise-en-ligne",
      fr: () => ({
        q: "Qui gère la mise en ligne ?",
        a: [
          [
            "Sitekept gère le déploiement, la configuration du domaine et la mise en ligne, jusqu'en production. Le but est que vous n'ayez pas à manipuler la partie technique. Pour savoir ce qui se contrôle avant d'ouvrir un site au public, lisez la ",
            link(
              "checklist SEO avant mise en ligne",
              article("checklist-seo-avant-mise-en-ligne")
            ),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "Who handles the launch?",
        a: [
          [
            "Sitekept handles deployment, domain name configuration and the launch, all the way to production. The goal is that you never have to deal with the technical side. To see what gets checked before a website opens to the public, read the ",
            link(
              "pre-launch SEO checklist",
              article("checklist-seo-avant-mise-en-ligne")
            ),
            ".",
          ],
        ],
      }),
    },
  ],
};

export const crmTheme: FaqThemeDefinition = {
  id: "crm",
  title: { fr: "CRM et back-office", en: "CRM and back office" },
  items: [
    {
      id: "a-quoi-sert",
      fr: () => ({
        q: "À quoi sert un CRM quand on a déjà un tableur et une boîte mail ?",
        a: [
          [
            "Un CRM est l'endroit où l'on suit chaque client, de la première demande jusqu'à la fin. Avec un tableur, une boîte mail et des conversations WhatsApp, le suivi tient jusqu'au jour où une demande passe à la trappe. Un CRM réunit les contacts, les demandes, les devis et les rendez-vous, et chacun voit ce qui attend une réponse. Les ",
            link("signes qu'un tableur ne suffit plus", article("quand-passer-a-un-crm")),
            " aident à choisir le moment, et la page ",
            link("CRM et back-office sur mesure", CRM),
            " montre à quoi cela ressemble.",
          ],
        ],
      }),
      en: () => ({
        q: "What is a CRM for when you already have a spreadsheet and an inbox?",
        a: [
          [
            "A CRM is the place where you follow each customer, from the first request to the end. With a spreadsheet, an inbox and WhatsApp conversations, follow-up holds until the day a request slips through. A CRM brings contacts, requests, quotes and appointments together, and everyone can see what is waiting for a reply. The ",
            link("signs that a spreadsheet is no longer enough", article("quand-passer-a-un-crm")),
            " help you choose the moment, and the ",
            link("custom CRM and back office", CRM),
            " page shows what it looks like.",
          ],
        ],
      }),
    },
    {
      id: "offre",
      fr: (f) => ({
        q: "Que comprend l'offre Site + CRM ?",
        a: [
          [
            `L'offre ${f.siteCrmLabel} est à ${f.siteCrm}. Elle comprend le site et un CRM de 6 modules : contacts et leads, demandes du formulaire, devis, agenda des rendez-vous, tableau de bord et relances par mail. Sont compris aussi la reprise de vos données existantes, une seule fois (par exemple un fichier Excel), et jusqu'à 3 comptes utilisateurs. Tout est écrit dans les `,
            link("conditions de l'offre Site + CRM", conditions("site-crm")),
            ".",
          ],
        ],
      }),
      en: (f) => ({
        q: "What does the Website + CRM offer include?",
        a: [
          [
            `The ${f.siteCrmLabel} offer costs ${f.siteCrm}. It includes the website and a CRM with 6 modules: contacts and leads, form requests, quotes, appointment calendar, dashboard and email follow-ups. Also included: a one-time import of your existing data (for example an Excel file) and up to 3 user accounts. It is all written in the `,
            link("terms of the Website + CRM offer", conditions("site-crm")),
            ".",
          ],
        ],
      }),
    },
    {
      id: "sur-mesure",
      fr: () => ({
        q: "Peut-on adapter le CRM à son métier ?",
        a: [
          [
            "Oui. Les 6 modules sont un point de départ : vous pouvez échanger n'importe quel module compris contre un autre. Un module en plus (stocks, commandes, factures, etc.) est sur devis. Le besoin change d'un métier à l'autre, et la page du service donne ",
            link("des exemples par métier", `${CRM}#sur-mesure`),
            ". Pour faire le tri, voyez ",
            link("ce que doit contenir le CRM d'une TPE", article("contenu-crm-independant-tpe")),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "Can the CRM be adapted to a specific trade?",
        a: [
          [
            "Yes. The 6 modules are a starting point: you can swap any included module for another one. An extra module (stock, orders, invoices, etc.) is quoted separately. Needs change from one trade to the next, and the service page gives ",
            link("examples by trade", `${CRM}#sur-mesure`),
            ". To sort out what you need, see ",
            link("what a micro-business CRM should contain", article("contenu-crm-independant-tpe")),
            ".",
          ],
        ],
      }),
    },
    {
      id: "installation",
      fr: () => ({
        q: "Où le CRM est-il installé ?",
        a: [
          [
            "Le CRM est en principe installé sur un sous-domaine de votre site ; un autre domaine est à votre charge. Après la livraison, les modifications sont sur devis, ou passent par la maintenance, qui couvre le CRM dans ses formules Pro et Premium. La page du service précise ",
            link("ce qui est compris à la livraison", `${CRM}#livraison`),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "Where is the CRM installed?",
        a: [
          [
            "The CRM normally sits on a subdomain of your website; a different domain is at your expense. After delivery, changes are quoted separately, or go through maintenance, which covers the CRM in its Pro and Premium plans. The service page sets out ",
            link("what is included on delivery", `${CRM}#livraison`),
            ".",
          ],
        ],
      }),
    },
  ],
};
