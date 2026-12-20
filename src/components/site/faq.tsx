import Link from "next/link";
import { FaqJsonLd } from "@/components/structured-data";

export interface FaqEntry {
  question: string;
  answer: string;
}

/**
 * Questions fréquentes, avec leurs données structurées `FAQPage`.
 * `<details>` natif : les réponses sont dans le HTML, lisibles sans JavaScript.
 * `more` : lien sous les questions, vers la suite (un thème de la page FAQ) ;
 * `href` est déjà dans la langue de la page.
 */
export function Faq({
  title,
  items,
  more,
}: {
  title: string;
  items: FaqEntry[];
  more?: { href: string; label: string };
}) {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
      <FaqJsonLd items={items} />
      <h2 className="max-w-[12ch] text-title">{title}</h2>
      <div className="border-t-2 border-current/15">
        {items.map((item) => (
          <details key={item.question} className="group border-b-2 border-current/15">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-5 text-xl font-bold leading-snug [&::-webkit-details-marker]:hidden">
              <h3 className="text-xl leading-snug tracking-tight">{item.question}</h3>
              <span
                aria-hidden="true"
                className="relative size-5 shrink-0 transition-transform duration-300 ease-bounce before:absolute before:inset-x-0 before:top-[calc(50%-1.5px)] before:h-[3px] before:rounded-full before:bg-current after:absolute after:inset-y-0 after:left-[calc(50%-1.5px)] after:w-[3px] after:rounded-full after:bg-current group-open:rotate-45"
              />
            </summary>
            <p className="max-w-[62ch] pb-6 opacity-85">{item.answer}</p>
          </details>
        ))}
        {more ? (
          <p className="mt-4">
            <Link href={more.href} className="link inline-flex min-h-11 items-center gap-2">
              {more.label}
              <span aria-hidden="true">→</span>
            </Link>
          </p>
        ) : null}
      </div>
    </div>
  );
}
