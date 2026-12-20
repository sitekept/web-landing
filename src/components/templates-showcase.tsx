import Image from "next/image";
import Link from "next/link";
import { publicTemplates } from "@/content/templates/registry";
import { getLocalizedValue, type SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";

/** Galerie des modèles de sites, chacun ouvrant sa démo. */
export function TemplatesShowcase({
  locale,
  title,
  description,
}: {
  locale: SiteLocale;
  title: string;
  description: string;
}) {
  const href = linkLocalizer(locale);

  return (
    <section className="px-5 py-12 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-7xl">
        <h2 className="max-w-[24ch] text-title">{title}</h2>
        <p className="mt-5 max-w-[62ch] text-lead text-ink-soft">{description}</p>
        <ul className="mt-12 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {publicTemplates.map((template) => {
            const copy = getLocalizedValue(template.gallery.copy, locale);

            return (
              <li key={template.slug} className="group relative">
                <div className="aspect-[16/9] overflow-hidden rounded-inset bg-ice-deep">
                  <Image
                    src={template.gallery.screenshot}
                    alt=""
                    width={1600}
                    height={827}
                    sizes="(min-width: 1024px) 400px, (min-width: 640px) 46vw, 92vw"
                    className="h-full w-full object-cover object-top transition-transform duration-500 ease-settle group-hover:scale-[1.03]"
                  />
                </div>
                <h3 className="mt-5 text-title-sm">
                  <Link
                    href={href(`/${template.slug}`)}
                    className="after:absolute after:inset-0 group-hover:text-electric"
                  >
                    {copy.name}
                  </Link>
                </h3>
                <p className="mt-2 text-ink-soft">{copy.description}</p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
