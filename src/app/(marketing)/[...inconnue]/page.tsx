import { notFound } from "next/navigation";
import { notFoundMetadata } from "@/views/not-found";

/**
 * Toute adresse qu'aucune autre route ne prend : affiche le `not-found.tsx` de
 * ce groupe, avec le menu et la langue du site. Sans ce fichier, Next sert sa
 * page 404 par défaut, en anglais et sans lien (plusieurs layouts racine).
 */
export const dynamic = "force-dynamic";
export const metadata = notFoundMetadata("fr");

export default function UnknownPage() {
  notFound();
}
