import Link from "next/link";
import type { ReactNode } from "react";
import { CONDITIONS_PATH, type ConditionsAnchor } from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { cn } from "@/lib/utils";
import { getPricingCopy } from "./copy";
import { Mark } from "./offer-parts";

/** Ancres de la page Conditions de vente : celles des offres, plus les trois transverses. */
export type ConditionsTarget = ConditionsAnchor | "delais" | "paiement" | "paiement-annuel";

/**
 * Lien vers une section des Conditions de vente. Son texte dit où il mène :
 * « La maintenance dans les Conditions de vente ».
 */
export function ConditionsLink({
  locale,
  anchor,
  section,
}: {
  locale: SiteLocale;
  anchor: ConditionsTarget;
  /** Nom de la section, avec son article : « Le paiement annuel ». */
  section: string;
}) {
  const copy = getPricingCopy(locale);

  return (
    <Link
      href={linkLocalizer(locale)(`${CONDITIONS_PATH}#${anchor}`)}
      className="link inline-flex min-h-11 items-center"
    >
      {copy.conditionsLinkLabel(section)}
    </Link>
  );
}

/** Précisions sous un tableau : quelques phrases, puis le lien vers les conditions. */
export function Notes({
  notes,
  className,
  children,
}: {
  notes: string[];
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={cn("mt-8 max-w-[68ch] space-y-3 text-base", className)}>
      {notes.map((note) => (
        <p key={note}>{note}</p>
      ))}
      {children ? <p>{children}</p> : null}
    </div>
  );
}

/** Liste de ce qu'une offre seule comprend : une coche par ligne. */
export function IncludedList({
  items,
  locale,
  className,
}: {
  items: string[];
  locale: SiteLocale;
  className?: string;
}) {
  return (
    <ul className={cn("space-y-2.5", className)}>
      {items.map((item) => (
        <li key={item} className="flex gap-2 leading-snug">
          <Mark cell locale={locale} />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}
