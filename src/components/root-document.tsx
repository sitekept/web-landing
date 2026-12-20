import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import { HtmlDocument } from "@/components/html-document";
import type { SiteLocale } from "@/i18n/locale";

export { buildRootMetadata, rootViewport } from "@/lib/root-metadata";

/**
 * Document des projets hébergés : Inter. Le site commercial a sa propre coquille
 * (`src/components/site/site-shell.tsx`) et sa propre police.
 */
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export function RootDocument({
  locale,
  children,
}: {
  locale: SiteLocale;
  children: ReactNode;
}) {
  return (
    <HtmlDocument
      locale={locale}
      htmlClassName={inter.variable}
      bodyClassName={inter.className}
    >
      {children}
    </HtmlDocument>
  );
}
