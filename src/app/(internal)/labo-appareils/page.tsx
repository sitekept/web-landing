import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LaboLoader } from "./labo-loader";

/**
 * Banc d'essai de l'ordinateur et du téléphone. Ouvert en local et sur les
 * previews, 404 en production. Ni lien, ni sitemap, ni indexation.
 */
export const metadata: Metadata = {
  title: "Labo appareils | Sitekept",
  robots: {
    index: false,
    follow: false,
    googleBot: { index: false, follow: false },
  },
};

export default function LaboAppareilsPage() {
  if (process.env.VERCEL_ENV === "production") notFound();

  return (
    <main className="fixed inset-0 overflow-hidden">
      <h1 className="sr-only">Labo : ordinateur et téléphone</h1>
      <LaboLoader />
    </main>
  );
}
