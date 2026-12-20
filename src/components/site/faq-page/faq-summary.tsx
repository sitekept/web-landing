import type { FaqTheme } from "@/content/faq";
import type { SiteLocale } from "@/i18n/locale";

/** Ancre du sommaire : les liens « Retour aux thèmes » y ramènent. */
export const FAQ_SUMMARY_ID = "faq-sommaire";

const COPY = {
  fr: {
    title: "Thèmes",
    total: (questions: number, themes: number) =>
      `${questions} questions, ${themes} thèmes`,
    questions: "questions",
  },
  en: {
    title: "Topics",
    total: (questions: number, themes: number) =>
      `${questions} questions, ${themes} topics`,
    questions: "questions",
  },
} as const;

/**
 * Sommaire des thèmes : en tête de page sur mobile, collant sur ordinateur.
 * Des liens d'ancre seuls, sans JavaScript. Le titre est un paragraphe et non
 * un `<h2>` : les `<h2>` de la page sont les thèmes.
 */
export function FaqSummary({
  themes,
  locale,
}: {
  themes: FaqTheme[];
  locale: SiteLocale;
}) {
  const copy = COPY[locale];
  const total = themes.reduce((sum, theme) => sum + theme.items.length, 0);

  return (
    <nav
      id={FAQ_SUMMARY_ID}
      aria-labelledby={`${FAQ_SUMMARY_ID}-titre`}
      className="scroll-mt-28 lg:sticky lg:top-28 lg:max-h-[calc(100dvh-8.5rem)] lg:-m-1 lg:self-start lg:overflow-y-auto lg:p-1"
    >
      <p
        id={`${FAQ_SUMMARY_ID}-titre`}
        className="text-title-sm font-extrabold tracking-tight"
      >
        {copy.title}
      </p>
      <p className="mt-1 text-base text-ink-soft">
        {copy.total(total, themes.length)}
      </p>
      <ol className="mt-5 border-t-2 border-ice-line">
        {themes.map((theme) => (
          <li key={theme.id} className="border-b-2 border-ice-line">
            <a
              href={`#${theme.id}`}
              className="group flex min-h-11 items-center justify-between gap-4 py-2 font-semibold hover:text-electric"
            >
              <span className="underline-offset-4 group-hover:underline">
                {theme.title}
              </span>
              <span className="shrink-0 text-base font-medium tabular-nums text-ink-soft">
                {theme.items.length}
                <span className="sr-only"> {copy.questions}</span>
              </span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
