import type { ReactNode } from "react";
import { SiteShell } from "@/components/site/site-shell";
import { offerPathMap } from "@/lib/localized-routes";
import { buildRootMetadata, rootViewport } from "@/lib/root-metadata";

/**
 * Layout racine d'une page d'offre (français), à part des autres pages : son
 * adresse n'est écrite que dans son propre HTML, jamais dans la table des
 * langues du reste du site. Lui seul connaît le `slug` demandé.
 */
export const metadata = buildRootMetadata("fr");
export const viewport = rootViewport;

export default async function OfferRootLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return (
    <SiteShell locale="fr" extraPaths={offerPathMap(slug, "fr")}>
      {children}
    </SiteShell>
  );
}
