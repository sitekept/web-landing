import Link from "next/link";
import { ROUTES } from "@/config/site";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import type { FaqFigures } from "./figures";
import type {
  FaqInline,
  FaqItem,
  FaqLink,
  FaqParagraph,
  FaqTheme,
  FaqThemeDefinition,
} from "./types";

/** Lien interne dans une réponse : `to` est un chemin français. */
export function link(text: string, to: string): FaqLink {
  return { text, to };
}

/** Chemin d'un article du blog, à partir de son slug français. */
export function article(slug: string): string {
  return `${ROUTES.blog}/${slug}`;
}

/** Chemin d'une section des Conditions de vente. */
export function conditions(anchor: string): string {
  return `${ROUTES.conditions}#${anchor}`;
}

const NBSP = "\u00a0";

/**
 * Espaces insécables du français : avant « ? ! : ; » % € » et après « « »,
 * pour qu'un signe ne parte jamais seul à la ligne.
 */
function frenchSpaces(text: string): string {
  return text.replace(/ ([?!:;»%€])/g, `${NBSP}$1`).replace(/« /g, `«${NBSP}`);
}

function toInlines(paragraph: FaqParagraph): FaqInline[] {
  return typeof paragraph === "string" ? [paragraph] : paragraph;
}

/**
 * Fabrique un thème dans une langue. La réponse affichée (`answer`) et son
 * texte brut (`answerText`) sortent de la même définition : le JSON-LD ne peut
 * pas dire autre chose que la page.
 */
export function buildTheme(
  definition: FaqThemeDefinition,
  locale: SiteLocale,
  figures: FaqFigures
): FaqTheme {
  const href = linkLocalizer(locale);
  const text = (value: string) =>
    locale === "fr" ? frenchSpaces(value) : value;

  const items: FaqItem[] = definition.items.map((entry) => {
    const copy = entry[locale](figures);
    const paragraphs = copy.a.map(toInlines);

    return {
      id: `${definition.id}-${entry.id}`,
      question: text(copy.q),
      answer: (
        <>
          {paragraphs.map((inlines, index) => (
            <p key={index}>
              {inlines.map((inline, position) =>
                typeof inline === "string" ? (
                  text(inline)
                ) : (
                  <Link key={position} href={href(inline.to)}>
                    {text(inline.text)}
                  </Link>
                )
              )}
            </p>
          ))}
        </>
      ),
      answerText: paragraphs
        .map((inlines) =>
          inlines
            .map((inline) =>
              text(typeof inline === "string" ? inline : inline.text)
            )
            .join("")
        )
        .join(" "),
    };
  });

  return { id: definition.id, title: definition.title[locale], items };
}
