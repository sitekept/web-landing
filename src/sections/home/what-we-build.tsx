import Link from "next/link";
import { Section } from "@/components/site/section";
import { VIGNETTES, type VignetteId } from "@/components/site/vignettes";
import { whatWeBuild } from "@/content/accueil";
import { getLocalizedText, type SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { cn } from "@/lib/utils";

/** Habillage de chaque panneau. Les textes sont dans `src/content/accueil.ts`. */
const PANELS: Record<VignetteId, string> = {
  crm: "bg-electric lg:col-span-7",
  ia: "bg-grape lg:col-span-5",
  pubs: "bg-sky text-ink lg:col-span-5",
  sites: "bg-ice text-ink lg:col-span-7",
};

export function WhatWeBuild({ locale }: { locale: SiteLocale }) {
  const href = linkLocalizer(locale);

  return (
    <Section id="construire" aria-labelledby="construire-titre">
      <h2 id="construire-titre" className="reveal text-hero">
        {getLocalizedText(whatWeBuild.title, locale)}
      </h2>
      <ul className="mt-12 grid gap-4 sm:gap-5 lg:mt-16 lg:grid-cols-12">
        {whatWeBuild.items.map((item) => {
          const Vignette = VIGNETTES[item.id];

          return (
            <li
              key={item.id}
              className={cn(
                "reveal flex flex-col justify-between gap-10 overflow-hidden rounded-panel p-7 sm:p-10",
                PANELS[item.id]
              )}
            >
              <div>
                <h3 className="text-title">{getLocalizedText(item.title, locale)}</h3>
                <p className="mt-4 max-w-[40ch]">{getLocalizedText(item.text, locale)}</p>
                <Link href={href(item.link.href)} className="link mt-5 inline-flex min-h-12 items-center">
                  {getLocalizedText(item.link.label, locale)}
                </Link>
              </div>
              <div className="mx-auto w-full max-w-[26rem]">
                <Vignette />
              </div>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}
