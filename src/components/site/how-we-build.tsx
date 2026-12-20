import { Section } from "@/components/site/section";
import type { LocalizedText, SiteLocale } from "@/i18n/locale";

/**
 * Bloc « Comment on construit » : les outils réellement utilisés dans les
 * dépôts de l'agence, une ligne chacun. Sans numéro de version ni logo de
 * marque : le texte suffit, et il ne vieillit pas à chaque mise à jour.
 */
const COPY = {
  fr: {
    title: "Comment on construit",
    lead: "Des outils connus, ouverts et documentés : un autre développeur peut reprendre votre projet sans repartir de zéro.",
  },
  en: {
    title: "How we build",
    lead: "Well-known, open and documented tools: another developer can take over your project without starting from scratch.",
  },
} as const;

const TOOLS: { name: string; text: LocalizedText }[] = [
  {
    name: "Next.js",
    text: {
      fr: "Le cadre des sites et des applications : des pages prêtes avant l'arrivée du visiteur, donc rapides et lisibles par les moteurs de recherche.",
      en: "The framework behind the websites and apps: pages are ready before the visitor arrives, so they load fast and search engines can read them.",
    },
  },
  {
    name: "React",
    text: {
      fr: "Les écrans sont faits de pièces réutilisables : un bouton ou un formulaire se corrige une fois, partout.",
      en: "Screens are made of reusable parts: a button or a form is fixed once, everywhere.",
    },
  },
  {
    name: "TypeScript",
    text: {
      fr: "Le code est vérifié avant la mise en ligne : une bonne partie des erreurs est repérée à ce stade, avant d'atteindre vos clients.",
      en: "The code is checked before it goes live: a good share of the mistakes are caught at that stage, before they reach your customers.",
    },
  },
  {
    name: "Tailwind CSS",
    text: {
      fr: "La mise en forme : les mêmes couleurs, tailles et espacements sur toutes les pages, sur téléphone comme sur ordinateur.",
      en: "The styling: the same colours, sizes and spacing on every page, on a phone as on a computer.",
    },
  },
  {
    name: "Three.js",
    text: {
      fr: "La 3D dans le navigateur, pour les pages immersives.",
      en: "3D in the browser, for the immersive pages.",
    },
  },
  {
    name: "GSAP",
    text: {
      fr: "Les animations liées au défilement, pour les pages en 3D.",
      en: "Scroll-driven animations, for the 3D pages.",
    },
  },
  {
    name: "Supabase",
    text: {
      fr: "La base de données des CRM : vos contacts, vos demandes et vos devis, avec des accès par utilisateur.",
      en: "The database behind the CRMs: your contacts, requests and quotes, with per-user access.",
    },
  },
  {
    name: "GitHub",
    text: {
      fr: "Le code est versionné, chaque changement est gardé, et le dépôt vous est remis.",
      en: "The code is versioned, every change is kept, and the repository is handed over to you.",
    },
  },
  {
    name: "Vercel",
    text: {
      fr: "L'hébergement : le site est mis en ligne depuis le dépôt, sur un compte à votre nom.",
      en: "The hosting: the website goes live from the repository, on an account in your name.",
    },
  },
];

export function HowWeBuild({ locale }: { locale: SiteLocale }) {
  const copy = COPY[locale];

  return (
    <Section id="construction" aria-labelledby="construction-titre">
      <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <div>
          <h2 id="construction-titre" className="reveal max-w-[12ch] text-title">
            {copy.title}
          </h2>
          <p className="mt-6 max-w-[38ch] text-mist">{copy.lead}</p>
        </div>
        <dl className="border-t-2 border-night-line">
          {TOOLS.map((tool) => (
            <div
              key={tool.name}
              className="grid gap-x-8 gap-y-1 border-b-2 border-night-line py-5 sm:grid-cols-[9rem_minmax(0,1fr)]"
            >
              <dt className="text-xl font-extrabold tracking-tight">{tool.name}</dt>
              <dd className="max-w-[56ch] text-mist">{tool.text[locale]}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}
