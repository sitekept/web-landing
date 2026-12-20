import { buildOgImage } from "@/lib/og-image";

/**
 * Image de partage anglaise (Open Graph et Twitter), même dessin que
 * `src/app/opengraph-image/route.tsx`, texte en anglais.
 *
 * Route (`GET /en/opengraph-image`) plutôt que fichier de métadonnées
 * `opengraph-image.tsx` : sous un segment autre que la racine, Next suffixe
 * l'URL d'un hash (`/en/opengraph-image-1cwhjg`), et l'adresse stable que
 * déclarent `openGraphImagePath` (`page-metadata.ts`) et les métadonnées des
 * démos n'existerait pas. Prérendue au build.
 */
export const dynamic = "force-static";

export function GET() {
  return buildOgImage("en");
}
