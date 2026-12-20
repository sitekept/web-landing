import "server-only";
import type { SiteLocale } from "@/i18n/locale";
import {
  listContentFiles,
  memoizeContent,
  parseContent,
} from "@/lib/content/read-content";
import { offreSchema, type OffreData } from "@/lib/content/schemas";

export interface Offre extends OffreData {
  /** Nom du fichier. L'adresse vient du champ `slug`, propre à chaque langue. */
  id: string;
}

export const getOffres = memoizeContent((): Offre[] =>
  listContentFiles("offres", ".json")
    .map(({ slug, file, raw }) => ({
      id: slug,
      ...parseContent(offreSchema, JSON.parse(raw), file),
    }))
    .filter((offre) => offre.publie)
    .sort((a, b) => a.ordre - b.ordre)
);

export function getOffre(slug: string, locale: SiteLocale): Offre | undefined {
  return getOffres().find((offre) => offre.slug[locale] === slug);
}
