import type { ReactNode } from "react";
import { HtmlDocument } from "@/components/html-document";
import { ScenePlaceholder } from "@/components/scene";
import { AiBubble } from "@/components/scene/bubble/ai-bubble";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { WhatsAppFloat } from "@/components/site/whatsapp-float";
import { OrganizationJsonLd } from "@/components/structured-data";
import { ROUTES } from "@/config/site";
import { SERVICE_LIST } from "@/content/services";
import { siteFont } from "@/fonts/site-font";
import type { SiteLocale } from "@/i18n/locale";
import type { PathMap } from "@/lib/i18n-paths";
import { LINKED_PATH_MAP, linkLocalizer } from "@/lib/localized-routes";
import { getMessage } from "@/lib/site-messages";

/**
 * Coquille des pages commerciales, partagée par le layout français
 * (`src/app/(marketing)/layout.tsx`) et le layout anglais
 * (`src/app/(site-en)/en/layout.tsx`), ainsi que par ceux des pages d'offre
 * (groupes `(offre)` et `(offer-en)`).
 *
 * Trois plans : la scène, fixe, au fond ; la page, au-dessus ; l'en-tête, fixe,
 * au-dessus de tout. La bulle IA est dans le plan de la page, sous ses textes et
 * ses blocs, pour passer aussi devant les fonds propres à l'accueil et aux
 * Tarifs. Le bouton WhatsApp rond, fixe, reste en bas à droite (sous
 * l'en-tête et son menu).
 */
export function SiteShell({
  locale,
  extraPaths,
  children,
}: {
  locale: SiteLocale;
  /** Paire français → anglais propre à une page hors de la table commune. */
  extraPaths?: PathMap;
  children: ReactNode;
}) {
  const href = linkLocalizer(locale);
  const t = (key: string) => getMessage(locale, key);

  return (
    <HtmlDocument
      locale={locale}
      htmlClassName={`${siteFont.variable} bg-night`}
      bodyClassName={`${siteFont.className} site bg-night`}
    >
      <OrganizationJsonLd locale={locale} />
      <a
        href="#page"
        className="btn btn-primary fixed left-4 top-4 z-[60] -translate-y-32 focus:translate-y-0"
      >
        {t("navigation.skip")}
      </a>
      <ScenePlaceholder />
      <SiteHeader
        locale={locale}
        pathMap={{ ...LINKED_PATH_MAP, ...extraPaths }}
        home={{ href: href(ROUTES.home), label: t("navigation.homeAria") }}
        services={SERVICE_LIST.map((service) => ({
          href: href(service.path),
          label: service.label[locale],
          description: service.description[locale],
        }))}
        links={[
          { href: href(ROUTES.work), label: t("navigation.projects") },
          { href: href(ROUTES.blog), label: t("navigation.blog") },
          { href: href(ROUTES.pricing), label: t("navigation.pricing") },
        ]}
        book={{ href: href(ROUTES.book), label: t("navigation.book") }}
        labels={{
          main: t("navigation.main"),
          services: t("navigation.services"),
          openMenu: t("navigation.openMenu"),
          closeMenu: t("navigation.closeMenu"),
          switchLabel: t("navigation.switchLabel"),
          switchAria: t("navigation.switchAria"),
        }}
      />
      <div className="relative z-10">
        <main id="page" className="min-h-screen">
          {children}
        </main>
        <SiteFooter locale={locale} />
        <AiBubble />
      </div>
      <WhatsAppFloat locale={locale} />
    </HtmlDocument>
  );
}
