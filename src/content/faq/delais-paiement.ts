import { ROUTES } from "@/config/site";
import { article, conditions, link } from "./build";
import type { FaqThemeDefinition } from "./types";

/**
 * Thèmes « Délais » et « Prix et paiement ». Source : les Conditions de vente,
 * sauf la question sur les moyens de paiement, tirée des Conditions
 * d'utilisation (`/terms`) et recopiée sans rien y ajouter.
 */

const AI = ROUTES.services["ia-automatisation"];

export const timelinesTheme: FaqThemeDefinition = {
  id: "delais",
  title: { fr: "Délais", en: "Timelines" },
  items: [
    {
      id: "en-ligne",
      fr: (f) => ({
        q: "Combien de temps faut-il pour être en ligne ?",
        a: [
          [
            `Le site internet est livré en ${f.siteDays}, et les échanges avec vous ont lieu pendant ces ${f.siteDays}. Avec un CRM intégré, comptez ${f.crmDays}. Si le besoin dépasse ce cadre, on vous l'annonce avant de démarrer. Sur l'intérêt d'être en ligne sans attendre, lisez `,
            link(
              "pourquoi un site rapide à lancer compte autant",
              article("site-web-rapide-pme-independant")
            ),
            ".",
          ],
        ],
      }),
      en: (f) => ({
        q: "How long does it take to go live?",
        a: [
          [
            `The website is delivered in ${f.siteDays}, and we work with you during those ${f.siteDays}. With a built-in CRM, allow ${f.crmDays}. If your needs go beyond that scope, we tell you before we start. On why going live without waiting matters, read `,
            link(
              "why a website that launches fast matters so much",
              article("site-web-rapide-pme-independant")
            ),
            ".",
          ],
        ],
      }),
    },
    {
      id: "jours-ouvres",
      fr: (f) => ({
        q: "Comment les délais sont-ils comptés ?",
        a: [
          [
            `Tous les délais annoncés se comptent en jours ouvrés : ${f.siteDays} pour le site internet, ${f.crmDays} pour le site avec son CRM, ${f.socialDays} pour la mise en place de l'automatisation des réseaux. C'est la première règle des `,
            link("conditions de vente", conditions("delais")),
            ".",
          ],
        ],
      }),
      en: (f) => ({
        q: "How are timelines counted?",
        a: [
          [
            `All stated timelines are counted in business days: ${f.siteDays} for the website, ${f.crmDays} for the website with its CRM, ${f.socialDays} to set up social media automation. It is the first rule of the `,
            link("terms of sale", conditions("delais")),
            ".",
          ],
        ],
      }),
    },
    {
      id: "ia",
      fr: () => ({
        q: "Quel est le délai pour un projet d'IA ?",
        a: [
          [
            "Il n'y a pas de délai unique : chaque projet d'IA commence par un appel, puis on vous remet un devis qui fixe le périmètre et le délai. On regarde d'abord vos outils et les tâches qui reviennent. La partie ",
            link("un devis par projet", `${AI}#devis`),
            " explique comment cela se passe.",
          ],
        ],
      }),
      en: () => ({
        q: "What is the timeline for an AI project?",
        a: [
          [
            "There is no single timeline: each AI project starts with a call, then we give you a quote that sets the scope and the timeline. We first look at your tools and the tasks that keep coming back. The section ",
            link("one quote per project", `${AI}#devis`),
            " explains how it works.",
          ],
        ],
      }),
    },
  ],
};

export const paymentTheme: FaqThemeDefinition = {
  id: "paiement",
  title: { fr: "Prix et paiement", en: "Pricing and payment" },
  items: [
    {
      id: "modalites",
      fr: (f) => ({
        q: "Quelles sont les modalités de paiement ?",
        a: [
          [
            `Pour un site ou un CRM, vous réglez ${f.deposit} à la commande, puis le solde à la livraison. Les abonnements sont payés au mois ; certains peuvent être payés à l'année, avec ${f.discount} de remise. Le détail est dans la partie `,
            link("paiement des sites et des CRM", conditions("paiement")),
            " des conditions de vente.",
          ],
        ],
      }),
      en: (f) => ({
        q: "How does payment work?",
        a: [
          [
            `For a website or a CRM, you pay ${f.deposit} when you order, then the balance on delivery. Subscriptions are paid monthly; some can be paid yearly, with a ${f.discount} discount. The details are in the `,
            link("payment for websites and CRMs", conditions("paiement")),
            " section of the terms of sale.",
          ],
        ],
      }),
    },
    {
      id: "abonnement",
      fr: (f) => ({
        q: "Est-ce qu'il y a un abonnement obligatoire ?",
        a: [
          [
            `Non. L'offre est pensée pour vendre un site, pas une dépendance : Sitekept n'impose pas d'abonnement mensuel pour conserver votre site. Des frais incompressibles comme l'hébergement ou le nom de domaine peuvent exister selon le contexte. Les abonnements proposés (maintenance, suivi ${f.seoLabel}, packs de contenus, gestion des pubs) sont optionnels et sans engagement, sauf si vous choisissez le paiement annuel. Pour comparer les deux modèles, lisez `,
            link(
              "louer ou posséder son site",
              article("louer-ou-posseder-son-site-internet")
            ),
            ".",
          ],
        ],
      }),
      en: (f) => ({
        q: "Is a subscription mandatory?",
        a: [
          [
            `No. The offer is designed to sell a website, not a dependency: Sitekept does not require a monthly subscription to keep your website. Unavoidable costs such as hosting or the domain name may apply depending on the context. The subscriptions on offer (maintenance, ${f.seoLabel} follow-up, content packs, ads management) are optional and carry no commitment, unless you choose annual payment. To compare the two models, read `,
            link(
              "renting or owning your website",
              article("louer-ou-posseder-son-site-internet")
            ),
            ".",
          ],
        ],
      }),
    },
    {
      id: "annuel",
      fr: (f) => ({
        q: "Peut-on payer un abonnement à l'année ?",
        a: [
          [
            `Oui. Les abonnements de maintenance, de ${f.seoLabel} et les packs de contenus peuvent être payés en une fois pour l'année, avec ${f.discount} de remise. Exemple : le ${f.seoLabel} à ${f.seo} revient à ${f.seoTwelveMonths} sur douze mois, et à ${f.seoAnnual} en paiement annuel. Le paiement annuel ne s'applique pas à la gestion des pubs : voir la partie `,
            link("paiement annuel", conditions("paiement-annuel")),
            " des conditions.",
          ],
        ],
      }),
      en: (f) => ({
        q: "Can a subscription be paid yearly?",
        a: [
          [
            `Yes. Maintenance, ${f.seoLabel} and content pack subscriptions can be paid in one go for the year, with a ${f.discount} discount. Example: ${f.seoLabel} at ${f.seo} comes to ${f.seoTwelveMonths} over twelve months, and to ${f.seoAnnual} with annual payment. Annual payment does not apply to ads management: see the `,
            link("annual payment", conditions("paiement-annuel")),
            " section of the terms.",
          ],
        ],
      }),
    },
    {
      // Source : `/terms`, partie « Tarifs et paiements ».
      id: "moyens",
      fr: () => ({
        q: "Quels moyens de paiement sont acceptés ?",
        a: [
          [
            "Les paiements s'effectuent par virement bancaire ou carte bancaire. Les tarifs sont indiqués en euros, toutes taxes comprises, et le solde est dû à la livraison du site. Ces modalités figurent dans les ",
            link("conditions d'utilisation de Sitekept", ROUTES.terms),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "Which payment methods are accepted?",
        a: [
          [
            "Payments can be made by bank transfer or card. Prices are quoted in euros, all taxes included, and the balance is due upon delivery of the website. These terms are set out in ",
            link("Sitekept's terms of use", ROUTES.terms),
            ".",
          ],
        ],
      }),
    },
    {
      id: "frais-en-plus",
      fr: () => ({
        q: "Quels frais restent à payer en plus du prix affiché ?",
        a: [
          [
            "Quatre postes ne sont pas dans les prix de l'agence, et vous les payez en direct : le nom de domaine, enregistré à votre nom ; l'hébergement, quand l'offre gratuite de l'hébergeur ne suffit pas ; les frais d'usage d'un projet d'IA (IA, WhatsApp, minutes d'appel, etc.) ; le budget publicitaire, réglé aux plateformes. Après la livraison, une page ou un module en plus sont sur devis, comme toute modification hors maintenance. Les prix des offres sont réunis sur la ",
            link("grille des tarifs", ROUTES.pricing),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "What costs come on top of the listed price?",
        a: [
          [
            "Four items are not part of the agency's prices, and you pay them directly: the domain name, registered in your name; hosting, when the host's free plan is not enough; the usage costs of an AI project (AI, WhatsApp, call minutes, etc.); the ad budget, paid to the platforms. After delivery, an extra page or module is quoted separately, as is any change outside a maintenance plan. The prices of every offer are gathered on the ",
            link("price list", ROUTES.pricing),
            ".",
          ],
        ],
      }),
    },
  ],
};
