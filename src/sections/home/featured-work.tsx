import Link from "next/link";
import { RealisationGrid } from "@/components/site/realisation-card";
import { Section } from "@/components/site/section";
import { ROUTES } from "@/config/site";
import { featuredWork } from "@/content/accueil";
import { getLocalizedText, type SiteLocale } from "@/i18n/locale";
import { getFeaturedRealisations } from "@/lib/content/realisations";
import { linkLocalizer } from "@/lib/localized-routes";

export function FeaturedWork({ locale }: { locale: SiteLocale }) {
  return (
    <Section
      id="realisations"
      aria-labelledby="realisations-titre"
      className="home-section home-work"
    >
      <div className="reveal flex flex-wrap items-end justify-between gap-6">
        <div>
          <h2 id="realisations-titre" className="text-hero">
            {getLocalizedText(featuredWork.title, locale)}
          </h2>
          <p className="mt-4 text-lead text-mist">
            {getLocalizedText(featuredWork.text, locale)}
          </p>
        </div>
        <Link href={linkLocalizer(locale)(ROUTES.work)} className="btn btn-quiet">
          {getLocalizedText(featuredWork.link, locale)}
        </Link>
      </div>
      <div className="mt-12 lg:mt-16">
        <RealisationGrid realisations={getFeaturedRealisations()} locale={locale} />
      </div>
    </Section>
  );
}
