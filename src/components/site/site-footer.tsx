import Image from "next/image";
import Link from "next/link";
import { ROUTES, SITE } from "@/config/site";
import { SERVICE_LIST } from "@/content/services";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { getMessage } from "@/lib/site-messages";

const linkClassName =
  "inline-flex min-h-11 min-w-11 items-center text-mist underline-offset-4 hover:text-white hover:underline";

function FooterColumn({
  id,
  title,
  links,
}: {
  id: string;
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <nav aria-labelledby={id}>
      <h2 id={id} className="text-lg">
        {title}
      </h2>
      <ul className="mt-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={linkClassName}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteFooter({ locale }: { locale: SiteLocale }) {
  const href = linkLocalizer(locale);
  const t = (key: string) => getMessage(locale, key);

  return (
    // Sous 48rem, la marge basse garde la place du bouton WhatsApp rond (16 + 56 px).
    <footer className="relative bg-night px-5 pb-[calc(4.75rem+env(safe-area-inset-bottom))] pt-20 sm:px-8 md:pb-10">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-12 sm:gap-x-10 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))]">
        <div className="col-span-2 lg:col-span-1">
          <p className="text-4xl font-extrabold tracking-tight">{SITE.name}</p>
          <p className="mt-4 max-w-[34ch] text-mist">{t("footer.description")}</p>
          <p className="mt-4">
            <a href={`mailto:${SITE.email}`} className={linkClassName}>
              {SITE.email}
            </a>
            <br />
            <a href={`tel:${SITE.phone.e164}`} className={linkClassName}>
              {SITE.phone.display}
            </a>
          </p>
        </div>

        <FooterColumn
          id="pied-services"
          title={t("footer.services")}
          links={SERVICE_LIST.map((service) => ({
            href: href(service.path),
            label: service.label[locale],
          }))}
        />
        <FooterColumn
          id="pied-site"
          title={t("footer.site")}
          links={[
            { href: href(ROUTES.work), label: t("navigation.projects") },
            { href: href(ROUTES.blog), label: t("navigation.blog") },
            { href: href(ROUTES.pricing), label: t("navigation.pricing") },
            { href: href(ROUTES.faq), label: t("navigation.faq") },
            { href: href(ROUTES.offers), label: t("navigation.offers") },
            { href: href(ROUTES.book), label: t("navigation.book") },
          ]}
        />
        <FooterColumn
          id="pied-legal"
          title={t("footer.legal")}
          links={[
            { href: href(ROUTES.conditions), label: t("footer.conditions") },
            { href: href(ROUTES.legal), label: t("footer.legalNotice") },
            { href: href(ROUTES.privacy), label: t("footer.privacy") },
            { href: href(ROUTES.terms), label: t("footer.terms") },
          ]}
        />
      </div>

      {/* Le Vegeta marche sur ce trait. Il reste, sauf si le visiteur demande
          moins d'animations : le GIF et sa traversée sont alors retirés. */}
      <div className="relative mx-auto mt-24 max-w-7xl border-t-2 border-night-line pb-2 pt-6">
        <div className="pointer-events-none absolute -top-12 left-0 z-10 h-16 w-full overflow-hidden motion-reduce:hidden">
          <div className="animate-walk-across h-12 w-12">
            <Image
              src="/majin-vegeta/walk.gif"
              alt=""
              width={48}
              height={48}
              className="h-full w-full object-contain"
              unoptimized
            />
          </div>
        </div>
        <p className="text-base text-mist">{t("footer.copyright")}</p>
      </div>
    </footer>
  );
}
