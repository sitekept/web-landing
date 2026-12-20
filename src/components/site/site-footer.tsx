import Image from "next/image";
import Link from "next/link";
import { ROUTES, SITE } from "@/config/site";
import { getLocalizedText, type SiteLocale } from "@/i18n/locale";
import { getOffres } from "@/lib/content/offres";
import { linkLocalizer } from "@/lib/localized-routes";
import { getMessage } from "@/lib/site-messages";

const linkClassName =
  "inline-block py-1.5 text-mist underline-offset-4 hover:text-white hover:underline";

function FooterColumn({
  title,
  links,
}: {
  title: string;
  links: { href: string; label: string }[];
}) {
  return (
    <div>
      <h2 className="text-lg">{title}</h2>
      <ul className="mt-3">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={linkClassName}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function SiteFooter({ locale }: { locale: SiteLocale }) {
  const href = linkLocalizer(locale);
  const t = (key: string) => getMessage(locale, key);

  return (
    <footer className="relative bg-night px-5 pb-10 pt-20 sm:px-8">
      <div className="mx-auto grid max-w-7xl gap-12 md:grid-cols-2 lg:grid-cols-[minmax(0,1.7fr)_repeat(3,minmax(0,1fr))]">
        <div>
          <p className="text-4xl font-extrabold tracking-tight">{SITE.name}</p>
          <p className="mt-4 max-w-[34ch] text-mist">{t("footer.description")}</p>
          <p className="mt-6">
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
          title={t("footer.site")}
          links={[
            { href: href(ROUTES.work), label: t("navigation.work") },
            { href: href(ROUTES.offers), label: t("navigation.offers") },
            { href: href(ROUTES.blog), label: t("navigation.blog") },
            { href: href(ROUTES.book), label: t("navigation.book") },
          ]}
        />
        <FooterColumn
          title={t("footer.resources")}
          links={[
            ...getOffres().map((offre) => ({
              href: href(`${ROUTES.offers}/${offre.slug.fr}`),
              label: getLocalizedText(offre.nom, locale),
            })),
            { href: href(ROUTES.templates), label: t("navigation.templates") },
            { href: href(ROUTES.pricing), label: t("navigation.pricing") },
            { href: href(ROUTES.visibility), label: t("navigation.visibility") },
          ]}
        />
        <FooterColumn
          title={t("footer.legal")}
          links={[
            { href: href(ROUTES.legal), label: t("footer.legalNotice") },
            { href: href(ROUTES.privacy), label: t("footer.privacy") },
            { href: href(ROUTES.terms), label: t("footer.terms") },
          ]}
        />
      </div>

      {/* Le Vegeta marche sur ce trait. Il reste. */}
      <div className="relative mx-auto mt-24 max-w-7xl border-t-2 border-night-line pb-2 pt-6">
        <div className="pointer-events-none absolute -top-12 left-0 z-10 h-16 w-full overflow-hidden">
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
