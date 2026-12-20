import Link from "next/link";
import { ROUTES } from "@/config/site";
import { formatOfferPrice } from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import type { ServiceContent } from "./types";

/**
 * Page service « IA et automatisation ». Contenu court, à compléter : voir la
 * forme attendue dans `types.ts`.
 */
export function getContent(locale: SiteLocale): ServiceContent {
  const href = linkLocalizer(locale);
  const price = formatOfferPrice("ia", locale);

  if (locale === "en") {
    return {
      metaTitle: "AI and automation for your business | Sitekept",
      metaDescription:
        "Sitekept plugs AI into your tools to sort requests, summarize and draft replies. Each project is quoted after a call; your team stays in charge.",
      h1: "Bring AI into your business",
      lead: (
        <>
          <p>
            We plug AI into your tools, where it saves you time: sorting
            requests, summarizing, drafting a reply.
          </p>
          <p>Your team stays in charge and approves.</p>
        </>
      ),
      sections: [
        {
          id: "deroulement",
          title: "How it works",
          body: (
            <>
              <p>
                Every project starts with a call. We look at your tools and at
                the tasks that keep coming back, then we send you a quote that
                sets the scope and the timeline.
              </p>
              <p>
                Usage fees (AI, WhatsApp, call minutes, etc.) are paid
                separately, by you.
              </p>
            </>
          ),
        },
      ],
      faq: [
        {
          question: "How much does an AI project cost?",
          answer:
            "Each project is quoted after a call. The quote sets its scope and its timeline.",
        },
        {
          question: "Are there costs on top of the quote?",
          answer:
            "Yes. Usage fees (AI, WhatsApp, call minutes, etc.) are paid separately, by you.",
        },
      ],
      closing: {
        title: "Let's talk about your tools.",
        body: (
          <p>
            AI and custom builds are {price}, after a call. All prices are on the{" "}
            <Link href={href(ROUTES.pricing)}>Pricing page</Link>, and the
            details of the offer in the{" "}
            <Link href={href(ROUTES.conditions)}>Terms of sale</Link>.
          </p>
        ),
      },
    };
  }

  return {
    metaTitle: "IA et automatisation pour votre entreprise | Sitekept",
    metaDescription:
      "Sitekept branche l'IA sur vos outils pour trier les demandes, résumer et préparer les réponses. Chaque projet est chiffré après un appel, votre équipe garde la main.",
    h1: "Intégrez l'IA dans votre business",
    lead: (
      <>
        <p>
          On branche l&apos;IA sur vos outils, là où elle vous fait gagner du
          temps : trier des demandes, résumer, préparer une réponse.
        </p>
        <p>Votre équipe garde la main et valide.</p>
      </>
    ),
    sections: [
      {
        id: "deroulement",
        title: "Comment ça se passe",
        body: (
          <>
            <p>
              Chaque projet commence par un appel. On regarde vos outils et les
              tâches qui reviennent sans cesse, puis on vous remet un devis qui
              fixe le périmètre et le délai.
            </p>
            <p>
              Les frais d&apos;usage (IA, WhatsApp, minutes d&apos;appel, etc.)
              sont payés à part, par vous.
            </p>
          </>
        ),
      },
    ],
    faq: [
      {
        question: "Combien coûte un projet d'IA ?",
        answer:
          "Chaque projet fait l'objet d'un devis, établi après un appel. Le devis fixe son périmètre et son délai.",
      },
      {
        question: "Y a-t-il des frais en plus du devis ?",
        answer:
          "Oui. Les frais d'usage (IA, WhatsApp, minutes d'appel, etc.) sont payés à part, par vous.",
      },
    ],
    closing: {
      title: "Parlons de vos outils.",
      body: (
        <p>
          L&apos;IA et le sur-mesure sont {price}, après un appel. Tous les prix
          sont sur la <Link href={href(ROUTES.pricing)}>page Tarifs</Link>, et
          le détail de l&apos;offre dans les{" "}
          <Link href={href(ROUTES.conditions)}>Conditions de vente</Link>.
        </p>
      ),
    },
  };
}
