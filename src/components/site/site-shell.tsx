import type { ReactNode } from "react";
import { HtmlDocument } from "@/components/html-document";
import { ScenePlaceholder } from "@/components/scene";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { OrganizationJsonLd } from "@/components/structured-data";
import { ROUTES } from "@/config/site";
import { siteFont } from "@/fonts/site-font";
import type { SiteLocale } from "@/i18n/locale";
import { SITE_PATH_MAP, linkLocalizer } from "@/lib/localized-routes";
import { getMessage } from "@/lib/site-messages";

/**
 * Coquille des pages commerciales, partagée par le layout français
 * (`src/app/(marketing)/layout.tsx`) et le layout anglais
 * (`src/app/(site-en)/en/layout.tsx`).
 *
 * Deux plans : la scène, fixe, au fond ; la page, au-dessus.
 */
export function SiteShell({
  locale,
  children,
}: {
  locale: SiteLocale;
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
        className="btn btn-gold fixed left-4 top-4 z-[60] -translate-y-32 focus:translate-y-0"
      >
        {t("navigation.skip")}
      </a>
      <ScenePlaceholder />
      <SiteHeader
        locale={locale}
        pathMap={SITE_PATH_MAP}
        home={{ href: href(ROUTES.home), label: t("navigation.homeAria") }}
        links={[
          { href: href(ROUTES.work), label: t("navigation.work") },
          { href: href(ROUTES.offers), label: t("navigation.offers") },
          { href: href(ROUTES.blog), label: t("navigation.blog") },
        ]}
        book={{ href: href(ROUTES.book), label: t("navigation.book") }}
        labels={{
          main: t("navigation.main"),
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
      </div>
    </HtmlDocument>
  );
}
