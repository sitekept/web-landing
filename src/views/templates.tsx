import type { Metadata } from "next";
import Link from "next/link";
import { BookCall } from "@/components/site/book-call";
import { PageHero } from "@/components/site/page-hero";
import { Sheet } from "@/components/site/section";
import { ROUTES } from "@/config/site";
import { TemplatesShowcase } from "@/components/templates-showcase";
import { getLocalizedText, type SiteLocale } from "@/i18n/locale";
import { templatesPageCopy } from "@/content/site-content";
import { getOffres } from "@/lib/content/offres";
import { getMessage } from "@/lib/site-messages";
import { buildPageMetadata } from "@/lib/page-metadata";
import { linkLocalizer } from "@/lib/localized-routes";
import { getMetierPage, metierPages } from "@/content/metier-pages";

export function templatesMetadata(locale: SiteLocale): Metadata {
  return buildPageMetadata({
    title:
      locale === "fr"
        ? "Modèles de sites internet par métier | Sitekept"
        : "Website templates by trade | Sitekept",
    description:
      locale === "fr"
        ? "13 modèles de sites prêts à personnaliser : boulangerie, dentiste, plombier, restaurant, avocat, immobilier. Adaptés à votre activité en 48h."
        : "13 website templates ready to customize: bakery, dentist, plumber, restaurant, lawyer, real estate. Adapted to your business in 48 hours.",
    path: "/templates",
    locale,
  });
}

export function TemplatesView({ locale }: { locale: SiteLocale }) {
  const href = linkLocalizer(locale);

  return (
    <>
      <PageHero
        locale={locale}
        title={getLocalizedText(templatesPageCopy.title, locale)}
        lead={getLocalizedText(templatesPageCopy.description, locale)}
        crumbs={[
          { name: getMessage(locale, "navigation.offers"), path: ROUTES.offers },
          { name: getMessage(locale, "navigation.templates"), path: ROUTES.templates },
        ]}
      />
      <Sheet className="py-12 sm:py-16">

      {/* Le titre porte le <h2> de section : sans lui, la page enchaînait
          directement du <h1> aux <h3> des cartes, sans niveau intermédiaire. */}
      <TemplatesShowcase
        locale={locale}
        title={
          locale === "fr"
            ? "Nos modèles de sites internet par métier"
            : "Our website templates by trade"
        }
        description={
          locale === "fr"
            ? "Chaque modèle est adapté aux besoins réels d’un métier : parcours de réservation, présentation des prestations, zone d’intervention ou prise de contact. Nous le personnalisons à votre activité et le mettons en ligne en 48h."
            : "Each template is built around the real needs of a trade: booking process, service descriptions, service area or contact. We tailor it to your business and launch it in 48 hours."
        }
      />

      {/* Liens entrants vers les pages métier. Sans eux, elles seraient
          orphelines : présentes au sitemap mais sans aucun lien du site. */}
      <section className="px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-7xl">
          <h2 className="max-w-[24ch] text-title">
            {locale === "fr"
              ? "Ce qu'il faut savoir avant de créer le site de votre métier"
              : "What to know before building a website for your trade"}
          </h2>
          <p className="mt-5 max-w-[62ch] text-ink-soft">
            {locale === "fr"
              ? "Chaque activité a ses attentes propres. Ces guides détaillent ce que cherchent vos clients, ce que le site doit afficher et ce qu'il faut préparer avant de démarrer."
              : "Every business has its own expectations. These guides explain what your customers are looking for, what the website needs to show and what to prepare before you start."}
          </p>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {getOffres().map((offre) => (
              <li key={offre.id}>
                <Link
                  href={href(`${ROUTES.offers}/${offre.slug.fr}`)}
                  className="block h-full rounded-inset bg-ice-deep px-5 py-4 font-bold transition-colors hover:bg-ice-line"
                >
                  {getLocalizedText(offre.titre, locale)}
                </Link>
              </li>
            ))}
            {metierPages.map((page) => (
              <li key={page.slug}>
                <Link
                  href={href(`/${page.slug}`)}
                  className="block h-full rounded-inset bg-ice-deep px-5 py-4 font-bold transition-colors hover:bg-ice-line"
                >
                  {getMetierPage(page.slug, locale).h1}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>
      </Sheet>
      <BookCall locale={locale} />
    </>
  );
}
