import type { FaqItem, FaqTheme } from "@/content/faq";
import type { SiteLocale } from "@/i18n/locale";
import { FAQ_SUMMARY_ID } from "./faq-summary";

const COPY = {
  fr: { questions: "questions", back: "Retour aux thèmes" },
  en: { questions: "questions", back: "Back to topics" },
} as const;

/**
 * Une question : `<details>` natif, la réponse est dans le HTML et se lit sans
 * JavaScript. L'ancre `#<thème>-<question>` est portée par le `<details>` ;
 * quand l'adresse la vise, la question passe au bleu.
 */
function FaqQuestion({ item }: { item: FaqItem }) {
  return (
    <details
      id={item.id}
      className="group scroll-mt-28 border-b-2 border-ice-line [&:target_h3]:text-electric"
    >
      <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-6 py-5 hover:text-electric [&::-webkit-details-marker]:hidden">
        <h3 className="text-xl leading-snug tracking-tight">{item.question}</h3>
        <span
          aria-hidden="true"
          className="relative mt-1 size-5 shrink-0 before:absolute before:inset-x-0 before:top-[calc(50%-1.5px)] before:h-[3px] before:rounded-full before:bg-current after:absolute after:inset-y-0 after:left-[calc(50%-1.5px)] after:w-[3px] after:rounded-full after:bg-current group-open:rotate-45 motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-settle"
        />
      </summary>
      <div className="rich max-w-[62ch] pb-7 text-ink-soft">{item.answer}</div>
    </details>
  );
}

/** Un thème : son `<h2>`, le nombre de questions, puis les questions. */
export function FaqThemeSection({
  theme,
  locale,
}: {
  theme: FaqTheme;
  locale: SiteLocale;
}) {
  const copy = COPY[locale];
  const titleId = `${theme.id}-titre`;

  return (
    <section id={theme.id} aria-labelledby={titleId} className="scroll-mt-28">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h2
          id={titleId}
          className="text-[clamp(1.75rem,1.45rem+1.4vw,2.5rem)] leading-[1.08]"
        >
          {theme.title}
        </h2>
        <p className="text-base text-ink-soft">
          {theme.items.length} {copy.questions}
        </p>
      </div>
      <div className="mt-5 border-t-2 border-ice-line">
        {theme.items.map((item) => (
          <FaqQuestion key={item.id} item={item} />
        ))}
      </div>
      <p className="mt-2 lg:hidden">
        <a
          href={`#${FAQ_SUMMARY_ID}`}
          className="link inline-flex min-h-11 items-center gap-2"
        >
          <span aria-hidden="true">↑</span>
          {copy.back}
        </a>
      </p>
    </section>
  );
}
