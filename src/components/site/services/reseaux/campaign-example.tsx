import type { ReactNode } from "react";
import {
  ADS_BUDGET_RATE,
  ADS_MIN_MONTHLY_CENTS,
  adsMonthlyFeeCents,
  formatEuro,
  formatPercent,
} from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";

/**
 * Exemple FICTIF de campagne publicitaire, pour la page « Réseaux sociaux et
 * publicité ». Composant serveur, en HTML et CSS seulement.
 *
 * Il montre un déroulé (objectif, audience, annonces testées, budget, suivi)
 * et le calcul des frais de gestion. Il ne contient aucun résultat : ni clics,
 * ni ventes, ni coût par résultat. Les budgets ci-dessous sont inventés pour
 * illustrer le calcul ; les frais viennent de `adsMonthlyFeeCents`.
 */
const EXAMPLE_BUDGETS_CENTS = [100000, 300000] as const;

type AdKind = "photo" | "video" | "text";

interface Copy {
  badge: string;
  caption: string;
  goal: { label: string; text: string };
  audience: { label: string; text: string };
  ads: { label: string; intro: string; items: { kind: AdKind; name: string; text: string }[] };
  budget: {
    label: string;
    intro: (minimum: string, rate: string) => string;
    columns: (rate: string) => [string, string, string];
    tableCaption: string;
    minimumApplies: (budget: string, rate: string, share: string, minimum: string) => string;
    shareApplies: (budget: string, rate: string, share: string) => string;
  };
  weekly: { label: string; items: string[]; end: string };
}

const COPY: Record<SiteLocale, Copy> = {
  fr: {
    badge: "Exemple fictif",
    caption: "Un salon de coiffure qui n'existe pas, une campagne d'un mois.",
    goal: {
      label: "Objectif",
      text: "Recevoir des demandes de rendez-vous depuis le site du salon.",
    },
    audience: {
      label: "Audience",
      text: "Les personnes qui vivent ou travaillent près du salon et qui s'intéressent à la coiffure. Diffusion sur Instagram et Facebook.",
    },
    ads: {
      label: "Annonces testées",
      intro: "Trois annonces tournent en même temps, pour voir laquelle parle le mieux.",
      items: [
        { kind: "photo", name: "Annonce A", text: "Une photo avant et après." },
        { kind: "video", name: "Annonce B", text: "Une courte vidéo du salon." },
        { kind: "text", name: "Annonce C", text: "Un texte et un bouton de rendez-vous." },
      ],
    },
    budget: {
      label: "Budget et frais",
      intro: (minimum, rate) =>
        `Le salon paie son budget pub directement aux plateformes. La gestion coûte le plus élevé de deux montants : ${minimum} ou ${rate} du budget.`,
      columns: (rate) => ["Budget pub du mois", `${rate} du budget`, "Frais de gestion"],
      tableCaption: "Frais de gestion pour deux budgets fictifs",
      minimumApplies: (budget, rate, share, minimum) =>
        `Avec ${budget} de budget, ${rate} font ${share} : c'est le minimum de ${minimum} qui s'applique.`,
      shareApplies: (budget, rate, share) =>
        `Avec ${budget} de budget, ${rate} font ${share} : c'est ce montant qui s'applique.`,
    },
    weekly: {
      label: "Chaque semaine",
      items: [
        "Quelle annonce amène des demandes, et laquelle n'en amène pas.",
        "Si les demandes viennent bien des personnes visées.",
        "Où déplacer le budget : on coupe ce qui ne sert pas, on renforce ce qui sert.",
      ],
      end: "En fin de mois, on garde l'annonce qui amène des demandes, on remplace les autres et on décide avec le salon de la suite.",
    },
  },
  en: {
    badge: "Fictional example",
    caption: "A hair salon that does not exist, a one-month campaign.",
    goal: {
      label: "Goal",
      text: "Receive appointment requests from the salon's website.",
    },
    audience: {
      label: "Audience",
      text: "People who live or work near the salon and are interested in hairdressing. Shown on Instagram and Facebook.",
    },
    ads: {
      label: "Ads tested",
      intro: "Three ads run at the same time, to see which one speaks best.",
      items: [
        { kind: "photo", name: "Ad A", text: "A before and after photo." },
        { kind: "video", name: "Ad B", text: "A short video of the salon." },
        { kind: "text", name: "Ad C", text: "A text and a booking button." },
      ],
    },
    budget: {
      label: "Budget and fees",
      intro: (minimum, rate) =>
        `The salon pays its ad budget directly to the platforms. Management costs the higher of two amounts: ${minimum} or ${rate} of the budget.`,
      columns: (rate) => ["Ad budget for the month", `${rate} of the budget`, "Management fee"],
      tableCaption: "Management fee for two fictional budgets",
      minimumApplies: (budget, rate, share, minimum) =>
        `With a ${budget} budget, ${rate} comes to ${share}: the ${minimum} minimum applies.`,
      shareApplies: (budget, rate, share) =>
        `With a ${budget} budget, ${rate} comes to ${share}: that amount applies.`,
    },
    weekly: {
      label: "Every week",
      items: [
        "Which ad brings in requests, and which one does not.",
        "Whether the requests come from the people we are targeting.",
        "Where to move the budget: we cut what does not help and strengthen what does.",
      ],
      end: "At the end of the month, we keep the ad that brings in requests, replace the others and decide on what comes next with the salon.",
    },
  },
};

/** Dessin d'une annonce, en formes simples : aucune photo, aucun logo. */
function AdSketch({ kind }: { kind: AdKind }) {
  const frame =
    "block size-16 shrink-0 overflow-hidden rounded-inset sm:aspect-[4/5] sm:size-auto sm:w-full";

  if (kind === "photo") {
    return (
      <span aria-hidden className={`${frame} grid grid-cols-2`}>
        <span className="bg-sky" />
        <span className="bg-electric" />
      </span>
    );
  }

  if (kind === "video") {
    return (
      <span aria-hidden className={`${frame} grid place-items-center bg-night`}>
        <span className="ml-1 block size-0 border-y-8 border-l-[14px] border-y-transparent border-l-white" />
      </span>
    );
  }

  return (
    <span
      aria-hidden
      className={`${frame} flex flex-col justify-center gap-1.5 bg-ice px-2.5 sm:gap-2.5 sm:px-4`}
    >
      <span className="block h-1.5 rounded-full bg-ink-soft sm:h-2" />
      <span className="block h-1.5 w-2/3 rounded-full bg-ice-line sm:h-2" />
      <span className="mt-1 block h-3 w-3/4 rounded-full bg-grape sm:h-5" />
    </span>
  );
}

function Step({
  number,
  label,
  children,
}: {
  number: number;
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-x-8 gap-y-2 border-t-2 border-ice-line py-6 sm:grid-cols-[9.5rem_minmax(0,1fr)]">
      <dt className="text-xl leading-tight font-extrabold tracking-tight">
        <span className="mb-1 block text-sm font-bold tracking-normal text-electric tabular-nums">
          {String(number).padStart(2, "0")}
        </span>
        {label}
      </dt>
      <dd className="min-w-0 space-y-4">{children}</dd>
    </div>
  );
}

export function CampaignExample({ locale }: { locale: SiteLocale }) {
  const copy = COPY[locale];
  const rate = formatPercent(ADS_BUDGET_RATE, locale);
  const minimum = formatEuro(ADS_MIN_MONTHLY_CENTS, locale);
  const columns = copy.budget.columns(rate);

  const rows = EXAMPLE_BUDGETS_CENTS.map((budgetCents) => {
    const shareCents = Math.round(budgetCents * ADS_BUDGET_RATE);
    const feeCents = adsMonthlyFeeCents(budgetCents);
    const budget = formatEuro(budgetCents, locale);
    const share = formatEuro(shareCents, locale);

    return {
      key: budgetCents,
      budget,
      share,
      fee: formatEuro(feeCents, locale),
      note:
        feeCents > shareCents
          ? copy.budget.minimumApplies(budget, rate, share, minimum)
          : copy.budget.shareApplies(budget, rate, share),
    };
  });

  return (
    <figure>
      <figcaption>
        <span className="inline-flex rounded-full bg-night px-4 py-1.5 text-sm font-bold tracking-wide text-white uppercase">
          {copy.badge}
        </span>
        <span className="mt-4 block text-ink-soft">{copy.caption}</span>
      </figcaption>

      <dl className="mt-8 border-b-2 border-ice-line">
        <Step number={1} label={copy.goal.label}>
          <p>{copy.goal.text}</p>
        </Step>

        <Step number={2} label={copy.audience.label}>
          <p>{copy.audience.text}</p>
        </Step>

        <Step number={3} label={copy.ads.label}>
          <p>{copy.ads.intro}</p>
          <div className="grid gap-4 sm:grid-cols-3 sm:gap-5">
            {copy.ads.items.map((ad) => (
              <div key={ad.name} className="flex items-center gap-4 sm:block">
                <AdSketch kind={ad.kind} />
                <p className="leading-snug sm:mt-3">
                  <strong className="block">{ad.name}</strong>
                  {ad.text}
                </p>
              </div>
            ))}
          </div>
        </Step>

        <Step number={4} label={copy.budget.label}>
          <p>{copy.budget.intro(minimum, rate)}</p>
          <table className="w-full border-collapse tabular-nums">
            <caption className="sr-only">{copy.budget.tableCaption}</caption>
            <thead>
              <tr className="text-sm leading-tight text-ink-soft">
                <th scope="col" className="pr-3 pb-2 text-left align-bottom font-semibold">
                  {columns[0]}
                </th>
                <th scope="col" className="px-3 pb-2 text-right align-bottom font-semibold">
                  {columns[1]}
                </th>
                <th scope="col" className="pb-2 pl-3 text-right align-bottom font-semibold">
                  {columns[2]}
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key} className="border-t-2 border-ice-line">
                  <td className="py-3 pr-3 whitespace-nowrap">{row.budget}</td>
                  <td className="px-3 py-3 text-right whitespace-nowrap">{row.share}</td>
                  <td className="py-3 pl-3 text-right text-xl font-extrabold whitespace-nowrap">
                    {row.fee}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="space-y-2 text-ink-soft">
            {rows.map((row) => (
              <p key={row.key}>{row.note}</p>
            ))}
          </div>
        </Step>

        <Step number={5} label={copy.weekly.label}>
          <ul>
            {copy.weekly.items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          <p>{copy.weekly.end}</p>
        </Step>
      </dl>
    </figure>
  );
}
