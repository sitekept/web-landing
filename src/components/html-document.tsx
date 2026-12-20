import type { ReactNode } from "react";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { Analytics } from "@vercel/analytics/next";
import "@/app/globals.css";
import { ProductionAnalytics } from "@/components/production-analytics";
import type { SiteLocale } from "@/i18n/locale";
import { ENV } from "@/lib/env";

/**
 * Document HTML commun à toutes les racines, sans police : chaque famille de
 * pages apporte la sienne. `next/font` précharge les polices de tout module
 * importé par un layout : les déclarer ici les imposerait au site entier.
 *
 * Le site a plusieurs layouts racines — un par groupe de routes (`(marketing)`,
 * `(demos)`, `(site-en)`, `(demos-en)`…) — pour que `<html lang>` soit fixé
 * statiquement selon la langue servie. Lire la langue depuis l'URL dans un
 * layout racine unique imposerait `headers()`, donc un rendu dynamique de tout
 * le site.
 */
interface HtmlDocumentProps {
  locale: SiteLocale;
  htmlClassName: string;
  bodyClassName: string;
  children: ReactNode;
}

export function HtmlDocument({
  locale,
  htmlClassName,
  bodyClassName,
  children,
}: HtmlDocumentProps) {
  return (
    <html lang={locale} className={`motion-safe:scroll-smooth ${htmlClassName}`}>
      <body suppressHydrationWarning className={bodyClassName}>
        {children}
        <SpeedInsights />
        <Analytics />
      </body>
      {ENV.NEXT_PUBLIC_GA_ID ? (
        <ProductionAnalytics gaId={ENV.NEXT_PUBLIC_GA_ID} />
      ) : null}
    </html>
  );
}
