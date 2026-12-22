import "server-only";
import {
  listContentFiles,
  memoizeContent,
  parseContent,
} from "@/lib/content/read-content";
import { realisationSchema, type RealisationData } from "@/lib/content/schemas";

export interface Realisation extends RealisationData {
  /** Nom du fichier. */
  slug: string;
}

/** Toutes les fiches de `content/realisations/`, dans l'ordre d'affichage. */
export const getRealisations = memoizeContent((): Realisation[] =>
  listContentFiles("realisations", ".json")
    .map(({ slug, file, raw }) => ({
      slug,
      ...parseContent(realisationSchema, JSON.parse(raw), file),
    }))
    .sort((a, b) => a.ordre - b.ordre)
);

export function getRealisation(slug: string): Realisation | undefined {
  return getRealisations().find((realisation) => realisation.slug === slug);
}
