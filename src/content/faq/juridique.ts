import { ROUTES } from "@/config/site";
import { link } from "./build";
import type { FaqThemeDefinition } from "./types";

/**
 * Thèmes « Informations légales » et « Données personnelles ».
 *
 * Chaque réponse reprend une partie d'une page juridique du site, sans rien y
 * ajouter ni l'interpréter, et renvoie vers cette page :
 *  - `informations-legales` : Mentions légales (`/mentions-legales`), sauf
 *    `droit-applicable`, tirée des Conditions d'utilisation (`/terms`) ;
 *  - `donnees-personnelles` : Politique de confidentialité (`/privacy`).
 *
 * Seule la voix change : les pages disent « nous », la FAQ dit « Sitekept ».
 * Si une page juridique change, la réponse correspondante doit suivre. Ni
 * numéro de téléphone, ni adresse postale, ni ville ne sont recopiés ici.
 */

export const legalTheme: FaqThemeDefinition = {
  id: "informations-legales",
  title: { fr: "Informations légales", en: "Legal information" },
  items: [
    {
      // Mentions légales, 1. Éditeur du site.
      id: "editeur",
      fr: () => ({
        q: "Qui édite le site sitekept.com ?",
        a: [
          [
            "L'identité de l'éditeur du site sitekept.com figure dans les ",
            link("mentions légales", ROUTES.legal),
            " : raison sociale, forme juridique, numéro SIREN / SIRET, numéro de TVA intracommunautaire, siège social et directeur de la publication. On y trouve aussi une adresse e-mail et un numéro de téléphone.",
          ],
        ],
      }),
      en: () => ({
        q: "Who publishes the sitekept.com website?",
        a: [
          [
            "The identity of the publisher of sitekept.com is given in the ",
            link("legal notice", ROUTES.legal),
            ": company name, legal form, SIREN / SIRET number, EU VAT number, registered office and publication director. It also gives an email address and a phone number.",
          ],
        ],
      }),
    },
    {
      // Mentions légales, 2. Hébergement.
      id: "hebergeur",
      fr: () => ({
        q: "Qui héberge le site sitekept.com ?",
        a: [
          [
            "Le site est hébergé par Vercel Inc. L'adresse de l'hébergeur figure dans les ",
            link("mentions légales du site", ROUTES.legal),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "Who hosts the sitekept.com website?",
        a: [
          [
            "The website is hosted by Vercel Inc. The hosting provider's address is given in the ",
            link("site's legal notice", ROUTES.legal),
            ".",
          ],
        ],
      }),
    },
    {
      // Mentions légales, 6. Contact.
      id: "contact",
      fr: (f) => ({
        q: "Comment contacter Sitekept ?",
        a: [
          [
            `On peut écrire à Sitekept par e-mail, à ${f.email}. Un numéro de téléphone figure aussi sur la `,
            link("page des mentions légales", ROUTES.legal),
            ".",
          ],
        ],
      }),
      en: (f) => ({
        q: "How can you contact Sitekept?",
        a: [
          [
            `You can write to Sitekept by email, at ${f.email}. A phone number is also given on the `,
            link("legal notice page", ROUTES.legal),
            ".",
          ],
        ],
      }),
    },
    {
      // Mentions légales, 3. Propriété intellectuelle.
      id: "contenus",
      fr: () => ({
        q: "Peut-on réutiliser les textes et les images du site ?",
        a: [
          [
            "L'ensemble des contenus présents sur le site (textes, images, logos, mise en page) est protégé par le droit de la propriété intellectuelle. Toute reproduction, représentation ou diffusion, totale ou partielle, sans autorisation préalable de Sitekept est interdite. C'est la partie « Propriété intellectuelle » des ",
            link("mentions légales de Sitekept", ROUTES.legal),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "Can the site's text and images be reused?",
        a: [
          [
            "All content on the website (text, images, logos, layout) is protected by intellectual property law. Any reproduction, representation or distribution, in whole or in part, without the prior authorization of Sitekept is prohibited. This is the “Intellectual property” section of ",
            link("Sitekept's legal notice", ROUTES.legal),
            ".",
          ],
        ],
      }),
    },
    {
      // Conditions d'utilisation, 10. Droit applicable (sans la ville).
      id: "droit-applicable",
      fr: () => ({
        q: "Quel droit s'applique en cas de litige ?",
        a: [
          [
            "Les conditions d'utilisation de Sitekept sont régies par le droit français. Les parties s'engagent à tenter une résolution amiable avant toute action judiciaire. Les tribunaux compétents sont désignés dans la ",
            link(
              "partie « Droit applicable » des conditions d'utilisation",
              ROUTES.terms
            ),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "Which law applies in the event of a dispute?",
        a: [
          [
            "Sitekept's terms of use are governed by French law. The parties undertake to seek an amicable settlement before taking any legal action. The competent courts are named in the ",
            link("“Applicable law” section of the terms of use", ROUTES.terms),
            ".",
          ],
        ],
      }),
    },
  ],
};

export const privacyTheme: FaqThemeDefinition = {
  id: "donnees-personnelles",
  title: { fr: "Données personnelles", en: "Personal data" },
  items: [
    {
      // Confidentialité, 2. Données collectées.
      id: "collecte",
      fr: () => ({
        q: "Quelles données personnelles Sitekept collecte-t-il ?",
        a: [
          [
            "Sitekept peut collecter et traiter des informations d'identification (nom, prénom, adresse e-mail), des informations de contact (numéro de téléphone, adresse postale) et des informations professionnelles (nom de l'entreprise, secteur d'activité). S'y ajoutent des données de navigation (adresse IP, type de navigateur, pages visitées) et des données techniques (cookies, identifiants de session). La liste figure dans la ",
            link("politique de confidentialité", ROUTES.privacy),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "What personal data does Sitekept collect?",
        a: [
          [
            "Sitekept may collect and process identification information (first name, last name, email address), contact information (phone number, postal address) and professional information (company name, business sector). To these are added browsing data (IP address, browser type, pages visited) and technical data (cookies, session identifiers). The list is in the ",
            link("privacy policy", ROUTES.privacy),
            ".",
          ],
        ],
      }),
    },
    {
      // Confidentialité, 3. Finalités du traitement et 4. Base légale.
      id: "finalites",
      fr: () => ({
        q: "À quoi servent ces données ?",
        a: [
          [
            "Vos données personnelles sont utilisées pour fournir et améliorer les services, répondre à vos demandes et communications, gérer votre compte client, vous envoyer des informations sur les services, assurer la sécurité du site web et respecter les obligations légales. Leur traitement repose sur : votre consentement explicite, l'exécution d'un contrat, le respect d'obligations légales, les intérêts légitimes de Sitekept. Voir les parties ",
            link("« Finalités du traitement » et « Base légale »", ROUTES.privacy),
            " de la politique de confidentialité.",
          ],
        ],
      }),
      en: () => ({
        q: "What is this data used for?",
        a: [
          [
            "Your personal data is used to provide and improve the services, respond to your requests and communications, manage your customer account, send you information about the services, ensure the security of the website and comply with legal obligations. Its processing is based on: your explicit consent, the performance of a contract, compliance with legal obligations, Sitekept's legitimate interests. See the ",
            link("“Purposes of processing” and “Legal basis”", ROUTES.privacy),
            " sections of the privacy policy.",
          ],
        ],
      }),
    },
    {
      // Confidentialité, 5. Partage des données et 10. Transferts internationaux.
      id: "partage",
      fr: () => ({
        q: "Les données sont-elles vendues ou partagées ?",
        a: [
          [
            "Sitekept ne vend jamais vos données personnelles. Elles peuvent être partagées uniquement avec ses prestataires de services techniques, les autorités compétentes sur demande légale et, avec votre consentement explicite, ses partenaires. Si des données sont transférées en dehors de l'Espace économique européen, Sitekept s'assure que des garanties appropriées sont en place pour les protéger. Le détail est sur la ",
            link("page Confidentialité", ROUTES.privacy),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "Is the data sold or shared?",
        a: [
          [
            "Sitekept never sells your personal data. It may be shared only with its technical service providers, competent authorities upon legal request and, with your explicit consent, its partners. If data is transferred outside the European Economic Area, Sitekept ensures that appropriate safeguards are in place to protect it. The details are on the ",
            link("Privacy page", ROUTES.privacy),
            ".",
          ],
        ],
      }),
    },
    {
      // Confidentialité, 6. Conservation des données et 7. Sécurité des données.
      id: "conservation",
      fr: () => ({
        q: "Combien de temps les données sont-elles conservées, et comment sont-elles protégées ?",
        a: [
          [
            "Sitekept conserve vos données personnelles uniquement pendant la durée nécessaire aux finalités pour lesquelles elles ont été collectées, conformément à la législation applicable. Des mesures techniques et organisationnelles appropriées sont mises en œuvre pour les protéger contre tout accès non autorisé, perte, destruction ou altération. Ces deux points figurent dans la ",
            link("politique de confidentialité de Sitekept", ROUTES.privacy),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "How long is the data kept, and how is it protected?",
        a: [
          [
            "Sitekept retains your personal data only for as long as necessary for the purposes for which it was collected, in accordance with applicable legislation. Appropriate technical and organizational measures are implemented to protect it against unauthorized access, loss, destruction or alteration. Both points are in ",
            link("Sitekept's privacy policy", ROUTES.privacy),
            ".",
          ],
        ],
      }),
    },
    {
      // Confidentialité, 8. Vos droits.
      id: "droits",
      fr: () => ({
        q: "Quels sont vos droits sur vos données ?",
        a: [
          [
            "Conformément au RGPD, vous disposez des droits suivants : accès à vos données personnelles, rectification des données inexactes, effacement (droit à l'oubli), limitation du traitement, portabilité des données, opposition au traitement et retrait de votre consentement. Ils sont listés dans la partie ",
            link("« Vos droits »", ROUTES.privacy),
            " de la politique de confidentialité.",
          ],
        ],
      }),
      en: () => ({
        q: "What rights do you have over your data?",
        a: [
          [
            "In accordance with the GDPR, you have the following rights: access to your personal data, rectification of inaccurate data, erasure (right to be forgotten), restriction of processing, data portability, objection to processing and withdrawal of consent. They are listed in the ",
            link("“Your rights”", ROUTES.privacy),
            " section of the privacy policy.",
          ],
        ],
      }),
    },
    {
      // Confidentialité, 12. Contact et réclamations.
      id: "contact",
      fr: (f) => ({
        q: "Qui contacter pour une question sur vos données personnelles ?",
        a: [
          [
            `Pour toute question concernant la politique de confidentialité ou vos données personnelles, écrivez à ${f.email}. Si vous estimez que vos droits n'ont pas été respectés, vous pouvez déposer une réclamation auprès de la CNIL (Commission Nationale de l'Informatique et des Libertés). Les coordonnées sont à la fin de la `,
            link("page sur la confidentialité", ROUTES.privacy),
            ".",
          ],
        ],
      }),
      en: (f) => ({
        q: "Who should you contact with a question about your personal data?",
        a: [
          [
            `For any question about the privacy policy or your personal data, write to ${f.email}. If you believe your rights have not been respected, you can file a complaint with the CNIL (Commission Nationale de l'Informatique et des Libertés), the French data protection authority. The contact details are at the end of the `,
            link("page about privacy", ROUTES.privacy),
            ".",
          ],
        ],
      }),
    },
    {
      // Confidentialité, 9. Cookies.
      id: "cookies",
      fr: () => ({
        q: "Le site utilise-t-il des cookies ?",
        a: [
          [
            "Oui. Le site utilise des cookies pour améliorer votre expérience. Vous pouvez gérer vos préférences de cookies à tout moment via les paramètres de votre navigateur, comme l'indique la partie ",
            link("« Cookies »", ROUTES.privacy),
            " de la politique de confidentialité.",
          ],
        ],
      }),
      en: () => ({
        q: "Does the website use cookies?",
        a: [
          [
            "Yes. The website uses cookies to improve your experience. You can manage your cookie preferences at any time in your browser settings, as stated in the ",
            link("“Cookies”", ROUTES.privacy),
            " section of the privacy policy.",
          ],
        ],
      }),
    },
  ],
};
