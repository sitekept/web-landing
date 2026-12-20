import type { ReactNode } from "react";
import { Inter, Instrument_Serif } from "next/font/google";
import { HtmlDocument } from "@/components/html-document";
import type { SiteLocale } from "@/i18n/locale";

export { buildRootMetadata, rootViewport } from "@/lib/root-metadata";

/**
 * Document des démos, des projets hébergés et des pages internes : Inter, et
 * la police display des templates. Le site commercial a sa propre coquille
 * (`src/components/site/site-shell.tsx`) et sa propre police.
 */
const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

// Police display des templates : exposée en variable, appliquée nulle part ici.
const instrumentSerif = Instrument_Serif({
  weight: "400",
  style: ["normal", "italic"],
  subsets: ["latin"],
  display: "swap",
  preload: false,
  variable: "--font-display-serif",
});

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
      htmlClassName={`${inter.variable} ${instrumentSerif.variable}`}
      bodyClassName={inter.className}
    >
      {children}
    </HtmlDocument>
  );
}
