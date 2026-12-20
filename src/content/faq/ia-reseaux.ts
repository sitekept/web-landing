import { ROUTES } from "@/config/site";
import { article, conditions, link } from "./build";
import type { FaqThemeDefinition } from "./types";

/**
 * Thèmes « IA et automatisation » et « Réseaux sociaux et publicité ». Les
 * pages service ont leurs propres questions : celles-ci sont formulées
 * autrement et renvoient vers elles.
 */

const AI = ROUTES.services["ia-automatisation"];
const SOCIAL = ROUTES.services["reseaux-sociaux-publicite"];

export const aiTheme: FaqThemeDefinition = {
  id: "ia",
  title: { fr: "IA et automatisation", en: "AI and automation" },
  items: [
    {
      id: "ce-que-ca-change",
      fr: () => ({
        q: "Que change l'IA au quotidien pour un indépendant ou une TPE ?",
        a: [
          [
            "Elle prend les tâches qui reviennent et qui ne demandent pas votre savoir-faire, seulement votre temps : trier des messages, répondre aux mêmes questions, préparer un devis, relancer. Vous gardez les décisions et la relation avec vos clients. On ne branche pas tout d'un coup : on part de la tâche qui vous pèse le plus, puis on passe à la suivante. La page du service liste ",
            link("ce qu'elle peut faire chez vous", `${AI}#exemples`),
            ", des agents WhatsApp au tri des mails, et l'article ",
            link("six usages concrets de l'IA dans une TPE", article("ia-concretement-tpe")),
            " en décrit les limites.",
          ],
        ],
      }),
      en: () => ({
        q: "What does AI change day to day for a freelancer or a micro-business?",
        a: [
          [
            "It takes on the tasks that keep coming back and need your time rather than your expertise: sorting messages, answering the same questions, drafting a quote, following up. You keep the decisions and the relationship with your customers. We do not plug everything in at once: we start with the task that weighs on you most, then move on to the next. The service page lists ",
            link("what it can do for you", `${AI}#exemples`),
            ", from WhatsApp agents to email sorting, and the article ",
            link("six practical uses of AI in a micro-business", article("ia-concretement-tpe")),
            " sets out their limits.",
          ],
        ],
      }),
    },
    {
      id: "validation",
      fr: () => ({
        q: "L'IA peut-elle répondre à un client sans contrôle ?",
        a: [
          [
            "Non, pas en dehors du cadre fixé avec vous. L'IA prépare, une personne valide : un devis, une réponse délicate ou une facture ne partent pas sans relecture. Au départ, on fixe avec vous ce qu'elle peut faire seule, comme accuser réception d'une demande, et ce qui attend votre accord. C'est le principe décrit dans la partie ",
            link("l'humain garde la main", `${AI}#validation`),
            ", et les règles à poser avant de commencer sont dans ",
            link("automatiser sans perdre la main", article("automatiser-sans-perdre-la-main")),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "Can AI reply to a customer unsupervised?",
        a: [
          [
            "No, not outside the limits agreed with you. AI prepares, a person approves: a quote, a sensitive reply or an invoice does not go out without being reread. At the start, we agree with you on what it can do on its own, such as acknowledging a request, and what waits for your approval. This is the principle described in the section ",
            link("a person stays in charge", `${AI}#validation`),
            ", and the rules to set before you start are in ",
            link("automating without losing control", article("automatiser-sans-perdre-la-main")),
            ".",
          ],
        ],
      }),
    },
    {
      id: "devis-frais",
      fr: () => ({
        q: "Pourquoi l'IA est-elle sur devis, et qui paie les frais d'usage ?",
        a: [
          [
            "Chaque projet d'IA fait l'objet d'un devis, établi après un appel, qui fixe son délai et son périmètre : trier des mails et installer un agent d'appel ne demandent pas le même travail. Les frais d'usage (IA, WhatsApp, minutes d'appel, etc.) sont payés à part, par vous, et dépendent de l'utilisation que vous en faites. C'est écrit dans les ",
            link(
              "conditions de l'IA et de l'automatisation",
              conditions("ia-automatisation")
            ),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "Why is AI quoted individually, and who pays the usage costs?",
        a: [
          [
            "Each AI project gets its own quote, drawn up after a call, which sets its timeline and scope: sorting emails and setting up a call agent are not the same amount of work. Usage costs (AI, WhatsApp, call minutes, etc.) are paid separately, by you, and depend on how much you use them. It is written in the ",
            link("terms for AI and automation", conditions("ia-automatisation")),
            ".",
          ],
        ],
      }),
    },
    {
      id: "donnees",
      fr: () => ({
        q: "Que deviennent les données confiées à l'IA ?",
        a: [
          [
            "Vos contacts, vos échanges et vos documents restent à vous. L'IA n'accède qu'aux informations dont la tâche a besoin. Avant de commencer, on vous indique lesquelles elle lit et où elles sont conservées, comme l'explique la partie ",
            link("vos données restent les vôtres", `${AI}#donnees`),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "What happens to the data handed to AI?",
        a: [
          [
            "Your contacts, your conversations and your documents remain yours. AI only accesses the information the task needs. Before we start, we tell you which data it reads and where it is stored, as explained in the section ",
            link("your data stays yours", `${AI}#donnees`),
            ".",
          ],
        ],
      }),
    },
  ],
};

export const socialTheme: FaqThemeDefinition = {
  id: "reseaux-pubs",
  title: {
    fr: "Réseaux sociaux et publicité",
    en: "Social media and advertising",
  },
  items: [
    {
      id: "pourquoi",
      fr: () => ({
        q: "Une entreprise a-t-elle vraiment besoin d'être sur les réseaux sociaux ?",
        a: [
          [
            "Vos clients y passent du temps : une entreprise absente n'y est pas vue. Y être ne veut pas dire publier tous les jours, mais montrer votre travail avec régularité. Une page tenue à jour dit que vous êtes ouvert, actif et joignable. On ne promet ni abonnés ni ventes : on s'engage sur un rythme de publication, comme le détaille la page ",
            link("réseaux sociaux et publicité", `${SOCIAL}#pourquoi`),
            ". Pour tenir ce rythme, lisez ",
            link("comment publier régulièrement sans y passer ses soirées", article("publier-regulierement-sur-les-reseaux")),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "Does a business really need to be on social media?",
        a: [
          [
            "Your customers spend time there: a business that is absent is not seen. Being there does not mean posting every day, but showing your work regularly. A page kept up to date says you are open, active and reachable. We promise neither followers nor sales: we commit to a publishing rhythm, as the ",
            link("social media and advertising", `${SOCIAL}#pourquoi`),
            " page explains. To keep up that rhythm, read ",
            link("how to post regularly without losing your evenings", article("publier-regulierement-sur-les-reseaux")),
            ".",
          ],
        ],
      }),
    },
    {
      id: "formules",
      fr: (f) => ({
        q: "Quelle différence entre l'automatisation des réseaux et les packs de contenus ?",
        a: [
          [
            `Tout tient à une question : qui crée les contenus ? Avec l'automatisation (${f.automation}), vous créez : on crée vos pages Facebook, Instagram et TikTok et on installe une interface de publication, une IA avec validation humaine, mise en place en ${f.socialDays}. ${f.freeMonths} mois de maintenance de l'outil sont offerts, sauf si vous l'avez modifié vous-même. Avec les packs, l'agence prépare vos posts chaque mois. Dans les deux cas, rien ne part sans votre validation : le détail est dans les `,
            link("conditions des réseaux sociaux", conditions("reseaux")),
            ".",
          ],
        ],
      }),
      en: (f) => ({
        q: "What is the difference between social media automation and the content packs?",
        a: [
          [
            `It comes down to one question: who creates the content? With automation (${f.automation}), you create: we set up your Facebook, Instagram and TikTok pages and a publishing interface, AI with human approval, in place within ${f.socialDays}. ${f.freeMonths} months of maintenance of the tool are free, unless you have modified it yourself. With the packs, the agency prepares your posts every month. Either way, nothing goes out without your approval: the details are in the `,
            link("social media terms", conditions("reseaux")),
            ".",
          ],
        ],
      }),
    },
    {
      id: "packs",
      fr: (f) => ({
        q: "Que comprend un pack de contenus ?",
        a: [
          [
            `Trois rythmes au choix : Essentiel (${f.contenusEssentiel}) avec 10 posts par mois, soit 1 tous les 3 jours, chaque post étant repris en story, Pro (${f.contenusPro}) avec 15 posts, des stories et un rapport mensuel, Premium (${f.contenusPremium}) avec 20 posts, des stories, les réponses aux commentaires, un rapport mensuel et un traitement prioritaire. Un post, c'est un visuel et son texte, que vous validez avant publication. Les posts non utilisés dans le mois sont perdus, et les packs sont sans engagement. Ces prix sont repris dans `,
            link("tous les tarifs", ROUTES.pricing),
            ".",
          ],
        ],
      }),
      en: (f) => ({
        q: "What does a content pack include?",
        a: [
          [
            `Three rhythms to choose from: Essential (${f.contenusEssentiel}) with 10 posts per month, that is 1 every 3 days, each post reused as a story, Pro (${f.contenusPro}) with 15 posts, stories and a monthly report, Premium (${f.contenusPremium}) with 20 posts, stories, replies to comments, a monthly report and priority handling. A post means one visual and its text, which you approve before it is published. Posts not used within the month are lost, and the packs have no commitment. These prices appear in `,
            link("the full pricing", ROUTES.pricing),
            ".",
          ],
        ],
      }),
    },
    {
      id: "budget",
      fr: (f) => ({
        q: "Le budget publicitaire est-il compris dans le prix ?",
        a: [
          [
            `Non. Le budget pub n'est jamais compris : vous le payez directement aux plateformes, et les comptes pub restent à votre nom. La gestion est facturée à part, au mois, et payée en début de mois : ${f.ads}, ou ${f.adsRate} du budget pub si ce montant est plus élevé. Les visuels des pubs sont compris, comme l'indiquent les `,
            link("conditions de la gestion des publicités", conditions("pubs")),
            ". Pour décider du montant, lisez ",
            link("comment fixer son budget de publicité", article("budget-publicite-en-ligne")),
            ".",
          ],
        ],
      }),
      en: (f) => ({
        q: "Is the ad budget included in the price?",
        a: [
          [
            `No. The ad budget is never included: you pay it directly to the platforms, and the ad accounts stay in your name. Management is billed separately, monthly, and paid at the start of the month: ${f.ads}, or ${f.adsRate} of the ad budget if that amount is higher. Ad visuals are included, as stated in the `,
            link("terms for ads management", conditions("pubs")),
            ". To decide on the amount, read ",
            link("how to set an advertising budget", article("budget-publicite-en-ligne")),
            ".",
          ],
        ],
      }),
    },
    {
      id: "resultats",
      fr: () => ({
        q: "La publicité payante garantit-elle des résultats ?",
        a: [
          [
            "Non. Aucun résultat n'est garanti : on s'engage sur la gestion, c'est-à-dire préparer les annonces, les suivre et les ajuster. Une publicité montre votre offre à des personnes que vous choisissez : une zone, une tranche d'âge, un centre d'intérêt. On gère les campagnes sur Meta (Facebook et Instagram), Google, TikTok et LinkedIn : voir ",
            link("les pubs payantes, gérées pour vous", `${SOCIAL}#pubs`),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "Does paid advertising guarantee results?",
        a: [
          [
            "No. No results are guaranteed: we commit to the management, meaning preparing the ads, tracking them and adjusting them. An ad shows your offer to people you choose: an area, an age range, an interest. We manage campaigns on Meta (Facebook and Instagram), Google, TikTok and LinkedIn: see ",
            link("paid ads, managed for you", `${SOCIAL}#pubs`),
            ".",
          ],
        ],
      }),
    },
  ],
};
