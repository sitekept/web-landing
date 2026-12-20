import "server-only";
import {
  listContentFiles,
  memoizeContent,
  parseContent,
} from "@/lib/content/read-content";
import { realisationSchema, type RealisationData } from "@/lib/content/schemas";

export interface Realisation extends RealisationData {
  /** Nom du fichier : c'est l'adresse de la page, dans les deux langues. */
  slug: string;
}

/** Toutes les fiches, y compris celles qui ne sont pas publiées. */
const loadAll = memoizeContent((): Realisation[] =>
  listContentFiles("realisations", ".json")
    .map(({ slug, file, raw }) => ({
      slug,
      ...parseContent(realisationSchema, JSON.parse(raw), file),
    }))
    .sort((a, b) => a.ordre - b.ordre)
);

export function getRealisations(): Realisation[] {
  return loadAll().filter((realisation) => realisation.publie);
}

export function getFeaturedRealisations(): Realisation[] {
  return getRealisations().filter((realisation) => realisation.aLaUne);
}

export function getRealisation(slug: string): Realisation | undefined {
  return getRealisations().find((realisation) => realisation.slug === slug);
}
