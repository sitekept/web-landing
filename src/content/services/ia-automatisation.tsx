import Link from "next/link";
import { ROUTES } from "@/config/site";
import { formatOfferPrice } from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import type { ServiceContent } from "./types";

/**
 * Page service « IA et automatisation ».
 *
 * L'offre est sur devis : le mot vient de `formatOfferPrice("ia", locale)`,
 * jamais d'un texte écrit à la main. Trois liens internes dans les sections
 * (CRM, réseaux et publicité, conditions de vente), pas davantage.
 */
export function getContent(locale: SiteLocale): ServiceContent {
  const href = linkLocalizer(locale);
  const price = formatOfferPrice("ia", locale);
  const crm = href(ROUTES.services["crm-back-office"]);
  const ads = href(ROUTES.services["reseaux-sociaux-publicite"]);
  const conditions = href(`${ROUTES.conditions}#ia-automatisation`);

  if (locale === "en") {
    return {
      metaTitle: "AI agents and automation for your business | Sitekept",
      metaDescription:
        "WhatsApp and call agents, AI linked to your CRM, quotes, follow-ups, email sorting: we plug AI into your tools. You approve, and your data stays yours.",
      h1: "Bring AI into your business",
      lead: (
        <>
          <p>
            We plug AI into the tools you already use, so it takes on the tasks
            that keep coming back: answering, sorting, drafting a quote,
            following up.
          </p>
          <p>It prepares, you approve, and your data stays yours.</p>
        </>
      ),
      sections: [
        {
          id: "pourquoi-maintenant",
          title: "Why start now",
          body: (
            <>
              <p>
                For a long time, automating a task meant heavy development, out
                of reach for a freelancer or a micro-business. That is no longer
                true: the tools have become accessible, and AI can now take on
                one specific task inside the tools you already use.
              </p>
              <p>
                Recurring tasks are easy to hand over: sorting messages,
                answering the same questions, copying a request into a quote,
                following up. They do not need your expertise, only your time.
              </p>
              <p>
                Your customers, meanwhile, expect a quick reply, even when you
                are in a meeting or on a job site. A well-set-up AI answers the
                simple things right away and passes the rest on to you.
              </p>
            </>
          ),
        },
        {
          id: "exemples",
          title: "What it can do for you",
          body: (
            <>
              <p>Here is what we can set up, depending on your business.</p>
              <ul>
                <li>
                  <strong>WhatsApp agents</strong>: an agent answers common
                  questions on WhatsApp, collects the details of a request and
                  hands the conversation over to you as soon as it goes beyond
                  the scope you set.
                </li>
                <li>
                  <strong>Configurable call agents</strong>: an agent picks up
                  when you cannot, follows the script you defined (questions to
                  ask, information to give) and leaves you a summary of the
                  call.
                </li>
                <li>
                  <strong>AI linked to your CRM</strong>: every exchange is
                  summed up in the contact&apos;s record, with a suggested next
                  step beside it.
                </li>
                <li>
                  <strong>Quotes, follow-ups and invoices</strong>: the quote is
                  drafted from the request, the follow-up is prepared for the
                  planned date, and the invoice picks up the accepted quote.
                </li>
                <li>
                  <strong>Email sorting</strong>: messages are sorted by topic
                  and urgency, with a draft reply for the ones that keep coming
                  back.
                </li>
                <li>
                  <strong>Assistant on your website</strong>: it answers
                  visitors from your own content (services, opening hours,
                  practical details) and offers to take their request.
                </li>
                <li>
                  <strong>Ad analysis</strong>: your campaign results are read
                  and summed up in plain words, so you can see what brings in
                  requests and what costs money without bringing any. It goes
                  well with <Link href={ads}>having your ads managed</Link>.
                </li>
              </ul>
              <p>
                We do not set everything up at once. We start with the task that
                weighs on you most, get it right with you, then move on to the
                next one.
              </p>
            </>
          ),
        },
        {
          id: "validation",
          title: "A person stays in charge",
          body: (
            <>
              <p>
                AI prepares, a person approves. A quote, a delicate reply, an
                invoice: none of these goes out until someone on your team has
                read it.
              </p>
              <p>
                At the start, we agree with you on what it can do on its own
                (answer a common question, acknowledge a request) and what waits
                for your approval. When a request falls outside that scope, it
                hands over to you.
              </p>
            </>
          ),
        },
        {
          id: "donnees",
          title: "Your data stays yours",
          body: (
            <>
              <p>
                Your contacts, your conversations and your documents remain
                yours. AI only accesses the information the task needs, and
                before we start we tell you which data it reads and where it is
                stored.
              </p>
              <p>
                It is all the more useful when that data sits in one place. With
                a <Link href={crm}>CRM built for your business</Link>, it finds
                the contact, the history and the latest quote without anyone
                having to copy them.
              </p>
            </>
          ),
        },
        {
          id: "devis",
          title: "One quote per project",
          body: (
            <>
              <p>
                Every project starts with a call. We look at your tools and at
                the tasks that keep coming back, then we send you a quote that
                sets the scope and the timeline.
              </p>
              <p>
                The offer is available <strong>{price}</strong> because no two
                projects are alike: sorting emails and setting up a call agent
                do not take the same work.
              </p>
              <p>
                Usage costs (AI, WhatsApp, call minutes, etc.) are paid
                separately, by you. They depend on how much you use them. The
                details are in the <Link href={conditions}>terms of sale</Link>.
              </p>
            </>
          ),
        },
      ],
      proof: {
        title: "Example: a quote request comes in on WhatsApp",
        body: (
          <>
            <p>
              Take a tradesperson who spends the whole day on a job site. Here
              is one possible flow, to adapt to your tools.
            </p>
            <ul>
              <li>
                The WhatsApp agent replies right away, then asks for what is
                missing: the kind of work, the dimensions, a few photos.
              </li>
              <li>
                The request is filed in the CRM, with a summary of the
                conversation.
              </li>
              <li>
                A quote is drafted from the tradesperson&apos;s own price list.
              </li>
              <li>
                In the evening, the tradesperson reads it, corrects it if needed
                and approves it. The quote goes out in their name.
              </li>
              <li>
                If the customer does not answer, a follow-up is suggested a few
                days later. The tradesperson decides whether to send it.
              </li>
            </ul>
            <p>
              This is an example, not a client case: the real flow depends on
              your business and is decided during the call.
            </p>
          </>
        ),
      },
      faq: [
        {
          question: "What does AI change for a freelancer or a micro-business?",
          answer:
            "It takes on the tasks that keep coming back: sorting messages, answering common questions, drafting a quote or a follow-up. You keep the decisions and the relationship with your customers. We start with a single task, the one that weighs on you most.",
        },
        {
          question: "Who approves what AI writes?",
          answer:
            "You do, or the person on your team you choose. AI prepares, a person reads and approves before anything is sent. At the start, we agree with you on what it can send on its own, such as an acknowledgement of a request.",
        },
        {
          question: "Where is my data?",
          answer:
            "It remains yours. AI only accesses the information the task needs. Before we start, we tell you which data it reads and where it is stored.",
        },
        {
          question: "How much does it cost, and why is it quoted?",
          answer: `The offer is available ${price} because no two projects take the same work. The quote is drawn up after a call; it sets the scope and the timeline of your project.`,
        },
        {
          question: "Are there costs on top of the quote?",
          answer:
            "Yes. Usage costs (AI, WhatsApp, call minutes, etc.) are paid separately, by you. They depend on how much you use them.",
        },
        {
          question: "Where should we start?",
          answer:
            "With the task that comes back most often and takes most of your time. Write it down with a few real examples, then book a call: we look with you at whether AI can take it on, and with which tools.",
        },
      ],
      closing: {
        title: "Let's talk about the task that weighs on you.",
        body: (
          <p>
            AI and automation are available {price}: each project is quoted
            after a call, with its scope and its timeline. Book a call to talk
            it through; we look at your tools and tell you what is worth
            automating, and what is not. The other prices are on the{" "}
            <Link href={href(ROUTES.pricing)}>Pricing page</Link>.
          </p>
        ),
      },
    };
  }

  return {
    metaTitle: "IA et automatisation pour indépendants et TPE | Sitekept",
    metaDescription:
      "Agents WhatsApp et d'appel, IA reliée au CRM, devis, relances, tri des mails : on branche l'IA sur vos outils. Vous validez, vos données restent à vous.",
    h1: "Intégrez l'IA dans votre business",
    lead: (
      <>
        <p>
          On branche l&apos;IA sur les outils que vous utilisez déjà, pour
          qu&apos;elle prenne les tâches qui reviennent : répondre, trier,
          préparer un devis, relancer.
        </p>
        <p>Elle prépare, vous validez, et vos données restent les vôtres.</p>
      </>
    ),
    sections: [
      {
        id: "pourquoi-maintenant",
        title: "Pourquoi s'y mettre maintenant",
        body: (
          <>
            <p>
              Pendant longtemps, automatiser une tâche demandait un
              développement lourd, hors de portée d&apos;un indépendant ou
              d&apos;une TPE. Ce n&apos;est plus le cas : les outils sont
              devenus accessibles, et une IA peut aujourd&apos;hui prendre une
              tâche précise dans les outils que vous utilisez déjà.
            </p>
            <p>
              Les tâches répétitives se délèguent bien : trier des messages,
              répondre aux mêmes questions, recopier une demande dans un devis,
              relancer. Elles ne demandent pas votre savoir-faire, seulement
              votre temps.
            </p>
            <p>
              Vos clients, eux, attendent une réponse rapide, y compris quand
              vous êtes en rendez-vous ou sur un chantier. Une IA bien réglée
              répond tout de suite à ce qui est simple, et vous transmet le
              reste.
            </p>
          </>
        ),
      },
      {
        id: "exemples",
        title: "Ce qu'elle peut faire chez vous",
        body: (
          <>
            <p>
              Voici ce qu&apos;on peut mettre en place, selon votre activité.
            </p>
            <ul>
              <li>
                <strong>Agents WhatsApp</strong> : un agent répond aux questions
                courantes sur WhatsApp, recueille les informations d&apos;une
                demande et vous transmet la conversation dès qu&apos;elle sort
                du cadre fixé.
              </li>
              <li>
                <strong>Agents d&apos;appel configurables</strong> : un agent
                décroche quand vous ne le pouvez pas, suit le déroulé que vous
                avez défini (questions à poser, informations à donner) et vous
                laisse un résumé de l&apos;appel.
              </li>
              <li>
                <strong>IA reliée au CRM</strong> : chaque échange est résumé
                dans la fiche du contact, avec la suite à donner proposée à
                côté.
              </li>
              <li>
                <strong>Devis, relances et factures</strong> : le devis est
                préparé à partir de la demande, la relance est prête à la date
                prévue, la facture reprend le devis accepté.
              </li>
              <li>
                <strong>Tri des mails</strong> : les messages sont classés par
                sujet et par urgence, avec un brouillon de réponse pour ceux qui
                reviennent souvent.
              </li>
              <li>
                <strong>Assistant sur le site</strong> : il répond aux visiteurs
                à partir de vos contenus (services, horaires, informations
                pratiques) et leur propose de laisser leur demande.
              </li>
              <li>
                <strong>Analyse des pubs</strong> : les résultats de vos
                campagnes sont lus et résumés en clair, pour voir ce qui amène
                des demandes et ce qui coûte sans en amener. Elle complète bien{" "}
                <Link href={ads}>la gestion de vos publicités</Link>.
              </li>
            </ul>
            <p>
              On n&apos;installe pas tout d&apos;un coup. On part de la tâche
              qui vous pèse le plus, on la règle avec vous, puis on passe à la
              suivante.
            </p>
          </>
        ),
      },
      {
        id: "validation",
        title: "L'humain garde la main",
        body: (
          <>
            <p>
              L&apos;IA prépare, une personne valide. Un devis, une réponse
              délicate, une facture : rien de cela ne part sans qu&apos;une
              personne de votre équipe l&apos;ait relu.
            </p>
            <p>
              Au départ, on fixe avec vous ce qu&apos;elle peut faire seule
              (répondre à une question courante, accuser réception d&apos;une
              demande) et ce qui attend votre accord. Quand une demande sort de
              ce cadre, elle vous passe la main.
            </p>
          </>
        ),
      },
      {
        id: "donnees",
        title: "Vos données restent les vôtres",
        body: (
          <>
            <p>
              Vos contacts, vos échanges et vos documents restent à vous.
              L&apos;IA n&apos;accède qu&apos;aux informations dont la tâche a
              besoin, et on vous indique avant de commencer lesquelles elle lit
              et où elles sont conservées.
            </p>
            <p>
              Elle est d&apos;autant plus utile que ces données sont au même
              endroit. Avec un{" "}
              <Link href={crm}>CRM construit pour votre activité</Link>, elle
              retrouve le contact, l&apos;historique et le dernier devis sans
              que personne ait à les recopier.
            </p>
          </>
        ),
      },
      {
        id: "devis",
        title: "Un devis par projet",
        body: (
          <>
            <p>
              Chaque projet commence par un appel. On regarde vos outils et les
              tâches qui reviennent, puis on vous remet un devis qui fixe le
              périmètre et le délai.
            </p>
            <p>
              L&apos;offre est <strong>{price}</strong> parce que les projets ne
              se ressemblent pas : trier des mails et installer un agent
              d&apos;appel ne demandent pas le même travail.
            </p>
            <p>
              Les frais d&apos;usage (IA, WhatsApp, minutes d&apos;appel, etc.)
              sont payés à part, par vous. Ils dépendent de l&apos;utilisation
              que vous en faites. Le détail figure dans les{" "}
              <Link href={conditions}>conditions de vente</Link>.
            </p>
          </>
        ),
      },
    ],
    proof: {
      title: "Exemple : une demande de devis arrive par WhatsApp",
      body: (
        <>
          <p>
            Prenons un artisan, en chantier toute la journée. Voici un déroulé
            possible, à adapter à vos outils.
          </p>
          <ul>
            <li>
              L&apos;agent WhatsApp répond tout de suite, puis demande ce qui
              manque : la nature des travaux, les dimensions, quelques photos.
            </li>
            <li>
              La demande est rangée dans le CRM, avec un résumé de
              l&apos;échange.
            </li>
            <li>
              Un devis est préparé à partir de la grille de prix de
              l&apos;artisan.
            </li>
            <li>
              Le soir, l&apos;artisan relit, corrige si besoin et valide. Le
              devis part à son nom.
            </li>
            <li>
              Sans réponse du client, une relance lui est proposée quelques
              jours plus tard. Il choisit de l&apos;envoyer ou non.
            </li>
          </ul>
          <p>
            C&apos;est un exemple, pas un cas client : le déroulé réel dépend de
            votre activité et se décide pendant l&apos;appel.
          </p>
        </>
      ),
    },
    faq: [
      {
        question: "Qu'est-ce que l'IA change pour un indépendant ou une TPE ?",
        answer:
          "Elle prend en charge les tâches qui reviennent : trier les messages, répondre aux questions courantes, préparer un devis ou une relance. Vous gardez les décisions et la relation avec vos clients. On commence par une seule tâche, celle qui vous pèse le plus.",
      },
      {
        question: "Qui valide ce que l'IA écrit ?",
        answer:
          "Vous, ou la personne de votre équipe que vous désignez. L'IA prépare, une personne relit et valide avant l'envoi. Au départ, on fixe avec vous ce qu'elle peut envoyer seule, comme un accusé de réception.",
      },
      {
        question: "Où sont mes données ?",
        answer:
          "Elles restent les vôtres. L'IA n'accède qu'aux informations dont la tâche a besoin. Avant de commencer, on vous indique lesquelles elle lit et où elles sont conservées.",
      },
      {
        question: "Combien ça coûte, et pourquoi est-ce sur devis ?",
        answer: `L'offre est ${price} parce que deux projets ne demandent jamais le même travail. Le devis est établi après un appel ; il fixe le périmètre et le délai de votre projet.`,
      },
      {
        question: "Y a-t-il des frais en plus du devis ?",
        answer:
          "Oui. Les frais d'usage (IA, WhatsApp, minutes d'appel, etc.) sont payés à part, par vous. Ils dépendent de l'utilisation que vous en faites.",
      },
      {
        question: "Par quoi commencer ?",
        answer:
          "Par la tâche qui revient le plus souvent et qui vous prend le plus de temps. Notez-la avec quelques exemples réels, puis réservez un appel : on regarde avec vous si l'IA peut la prendre en charge, et avec quels outils.",
      },
    ],
    closing: {
      title: "Parlons de la tâche qui vous pèse.",
      body: (
        <p>
          L&apos;IA et l&apos;automatisation sont {price} : chaque projet est
          chiffré après un appel, avec son périmètre et son délai. Réservez un
          appel pour en parler ; on regarde vos outils et on vous dit ce qui
          vaut la peine d&apos;être automatisé, et ce qui ne la vaut pas. Les
          autres prix sont sur la{" "}
          <Link href={href(ROUTES.pricing)}>page Tarifs</Link>.
        </p>
      ),
    },
  };
}
