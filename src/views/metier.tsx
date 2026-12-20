import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { BookButton } from "@/components/site/book-button";
import { BookCall } from "@/components/site/book-call";
import { Faq } from "@/components/site/faq";
import { PageHero } from "@/components/site/page-hero";
import { Sheet } from "@/components/site/section";
import { ROUTES } from "@/config/site";
import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import {
  findMetierPageBySlug,
  getMetierSlug,
  metierPages,
} from "@/content/metier-pages";
import { type SiteLocale } from "@/i18n/locale";
import { getArticleByKey } from "@/lib/content/blog";
import { buildPageMetadata } from "@/lib/page-metadata";
import { linkLocalizer } from "@/lib/localized-routes";

type LinkFn = (frenchPath: string) => string;

const linkClassName = "link";

/**
 * Article de blog qui approfondit une page métier (slug FR de la page →
 * slug FR de l'article). Le lien n'est rendu que si l'article existe, ce qui
 * permet de déclarer un article avant sa publication.
 */
const METIER_GUIDES: Record<string, string> = {
  "site-internet-restaurant": "site-restaurant-menu-prix-allergenes",
};
const NBSP = " ";

const COPY = {
  fr: {
    breadcrumbOffers: "Offres",
    seeDemo: "Voir la démo",
    intentTitle: "Ce que cherchent vos clients, et dans quel état d'esprit",
    intentIntro: (label: string) =>
      `Toutes les visites ne se valent pas. Un site efficace pour ${label} répond aux trois situations qui amènent réellement quelqu'un à vous chercher.`,
    mustDoTitle: "Ce que votre site doit faire",
    prepareTitle: "Ce qu'il faut préparer pour tenir les 48h",
    prepareIntro:
      "Le délai court à partir de la réception de l'acompte et de vos contenus. C'est presque toujours la préparation des éléments ci-dessous, et non le développement, qui détermine la date de mise en ligne.",
    prepareNote: (href: LinkFn): ReactNode => (
      <>
        La rédaction complète des textes et les photographies ne sont pas
        comprises dans le tarif de base&nbsp;; le détail de ce qui est inclus
        figure sur la{" "}
        <Link href={href("/tarifs")} className={linkClassName}>
          page tarifs
        </Link>
        .
      </>
    ),
    templateTitle: (label: string) => `Un modèle déjà pensé pour ${label}`,
    templateIntro:
      `Plutôt que de repartir d'une page blanche, nous adaptons une base construite autour des besoins réels du métier. C'est ce qui rend le tarif et le délai possibles. Vous pouvez la parcourir avant de décider${NBSP}: c'est une démonstration publique, avec des coordonnées fictives.`,
    seeAlso: (href: LinkFn): ReactNode => (
      <>
        Voir aussi{" "}
        <Link href={href("/templates")} className={linkClassName}>
          tous les modèles par métier
        </Link>{" "}
        et{" "}
        <Link href={href(ROUTES.work)} className={linkClassName}>
          nos réalisations
        </Link>
        .
      </>
    ),
    priceTitle: (label: string) =>
      `Combien coûte un site pour ${label}${NBSP}?`,
    priceParagraphs: [
      `Le site vitrine essentiel est à 1${NBSP}000${NBSP}€. C'est un paiement unique${NBSP}: il n'y a pas d'abonnement à régler pour que le site reste en ligne, et le nom de domaine est offert la première année. Un suivi est proposé en option, à 35${NBSP}€ par mois.`,
      "Ce tarif couvre la conception, le développement, la mise en ligne et une structure optimisée pour le référencement. Il ne couvre pas la rédaction complète de vos textes, les photographies, ni les fonctionnalités sur mesure — boutique, réservation propre, espace client — qui font l'objet d'un devis séparé.",
    ],
    priceLink: (href: LinkFn): ReactNode => (
      <>
        Le détail de ce qui est inclus, les modalités de paiement et la
        comparaison entre paiement unique et abonnement figurent sur la{" "}
        <Link href={href("/tarifs")} className={linkClassName}>
          page tarifs
        </Link>
        .
      </>
    ),
    guideLabel: `Pour aller plus loin${NBSP}:`,
    faqTitle: "Questions fréquentes",
    ctaTitle: "Un devis clair, sous 24h",
    ctaDescription: `Décrivez votre activité et ce que vous attendez du site. Nous revenons vers vous avec un cadre précis${NBSP}: ce qui est inclus, le délai, et le prix.`,
  },
  en: {
    breadcrumbOffers: "Offers",
    seeDemo: "View the demo",
    intentTitle: "What your customers are looking for, and the mindset they are in",
    intentIntro: (label: string) =>
      `Not all visits are equal. An effective website for ${label} covers the three situations that actually lead someone to look for you.`,
    mustDoTitle: "What your website needs to do",
    prepareTitle: "What to prepare to meet the 48-hour deadline",
    prepareIntro:
      "The clock starts once we have received the deposit and your content. It is almost always the preparation of the items below, not the development work, that determines the launch date.",
    prepareNote: (href: LinkFn): ReactNode => (
      <>
        Full copywriting and photography are not included in the base price;
        the details of what is included are on our{" "}
        <Link href={href("/tarifs")} className={linkClassName}>
          pricing page
        </Link>
        .
      </>
    ),
    templateTitle: (label: string) =>
      `A template already designed for ${label}`,
    templateIntro:
      "Rather than starting from a blank page, we adapt a template built around the real needs of the trade. That is what makes the price and the turnaround possible. You can browse it before deciding: it is a public demo, with fictitious contact details.",
    seeAlso: (href: LinkFn): ReactNode => (
      <>
        See also{" "}
        <Link href={href("/templates")} className={linkClassName}>
          all our templates by trade
        </Link>{" "}
        and{" "}
        <Link href={href(ROUTES.work)} className={linkClassName}>
          our work
        </Link>
        .
      </>
    ),
    priceTitle: (label: string) =>
      `How much does a website for ${label} cost?`,
    priceParagraphs: [
      "The essential business website costs €1,000. It is a one-time payment: there is no subscription to pay to keep the website online, and the domain name is free for the first year. Ongoing support is available as an option, at €35 a month.",
      "This price covers design, development, launch and an SEO-friendly structure. It does not cover full copywriting, photography or custom features — an online store, your own booking system, a client portal — which are quoted separately.",
    ],
    priceLink: (href: LinkFn): ReactNode => (
      <>
        The details of what is included, the payment terms and a comparison
        between a one-time payment and a subscription are on our{" "}
        <Link href={href("/tarifs")} className={linkClassName}>
          pricing page
        </Link>
        .
      </>
    ),
    guideLabel: "Further reading:",
    faqTitle: "Frequently asked questions",
    ctaTitle: "A clear quote within 24 hours",
    ctaDescription:
      "Tell us about your business and what you expect from your website. We will get back to you with a precise outline: what is included, the timeline and the price.",
  },
};

/** Slugs à prérendre pour une langue : chaque page a un slug par langue. */
export function getMetierStaticParams(locale: SiteLocale) {
  return metierPages.map((page) => ({
    metier: getMetierSlug(page.slug, locale),
  }));
}

export function metierMetadata(locale: SiteLocale, urlSlug: string): Metadata {
  const page = findMetierPageBySlug(urlSlug, locale);

  if (!page) {
    return {};
  }

  return buildPageMetadata({
    title: page.seoTitle,
    description: page.seoDescription,
    path: `/${page.slug}`,
    locale,
  });
}

export function MetierView({
  locale,
  slug,
}: {
  locale: SiteLocale;
  slug: string;
}) {
  const page = findMetierPageBySlug(slug, locale);

  if (!page) {
    notFound();
  }

  const copy = COPY[locale];
  const href = linkLocalizer(locale);
  const guideKey = METIER_GUIDES[page.slug];
  const guide = guideKey ? getArticleByKey(guideKey, locale) : undefined;

  return (
    <>
      <PageHero
        locale={locale}
        title={page.h1}
        lead={page.intro}
        crumbs={[
          { name: copy.breadcrumbOffers, path: ROUTES.offers },
          { name: page.h1, path: `/${page.slug}` },
        ]}
      >
        <div className="flex flex-wrap gap-3">
          <BookButton locale={locale} />
          <Link href={href(`/${page.demoSlug}`)} className="btn btn-quiet">
            {copy.seeDemo}
          </Link>
        </div>
      </PageHero>
      <Sheet className="py-12 sm:py-16">

      <section className="px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-7xl lg:pr-64">
          <h2 className="max-w-[24ch] text-title">
            {copy.intentTitle}
          </h2>
          <p className="mt-4 text-ink-soft">{copy.intentIntro(page.label)}</p>
          <ul className="mt-8 space-y-5">
            {page.searchIntent.map((item) => (
              <li
                key={item}
                className="border-l-2 border-ice-line pl-5 text-ink-soft"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-7xl lg:pr-64">
          <h2 className="max-w-[24ch] text-title">
            {copy.mustDoTitle}
          </h2>
          <dl className="mt-10 space-y-8">
            {page.siteMustDo.map((item) => (
              <div key={item.title}>
                <dt className="text-xl font-bold text-ink">
                  {item.title}
                </dt>
                <dd className="mt-2 text-ink-soft">{item.detail}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-7xl lg:pr-64">
          <h2 className="max-w-[24ch] text-title">
            {copy.prepareTitle}
          </h2>
          <p className="mt-4 text-ink-soft">{copy.prepareIntro}</p>
          <ul className="mt-8 space-y-3">
            {page.toPrepare.map((item) => (
              <li key={item} className="flex gap-3 text-ink-soft">
                <Check
                  className="mt-1 h-4 w-4 shrink-0 text-electric"
                  aria-hidden="true"
                />
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <p className="mt-8 text-ink-soft">{copy.prepareNote(href)}</p>
        </div>
      </section>

      <section className="px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-7xl lg:pr-64">
          <h2 className="max-w-[24ch] text-title">
            {copy.templateTitle(page.label)}
          </h2>
          <p className="mt-4 text-ink-soft">
            {copy.templateIntro}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={href(`/${page.demoSlug}`)} className="btn btn-ice">
                {page.demoName}
              </Link>
            {page.secondaryDemo ? (
              <Link href={href(`/${page.secondaryDemo.slug}`)} className="btn btn-ice">
                  {page.secondaryDemo.name}
                </Link>
            ) : null}
          </div>
          {page.secondaryDemo ? (
            <p className="mt-4 text-base text-ink-soft">
              {page.secondaryDemo.note}
            </p>
          ) : null}
          <p className="mt-6 text-base text-ink-soft">{copy.seeAlso(href)}</p>
          {guide ? (
            <p className="mt-2 text-base text-ink-soft">
              {copy.guideLabel}{" "}
              <Link href={href(`/blog/${guide.key}`)} className={linkClassName}>
                {guide.titre}
              </Link>
            </p>
          ) : null}
        </div>
      </section>

      <section className="px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-7xl lg:pr-64">
          <h2 className="max-w-[24ch] text-title">
            {copy.priceTitle(page.label)}
          </h2>
          {copy.priceParagraphs.map((paragraph) => (
            <p key={paragraph} className="mt-4 text-ink-soft">
              {paragraph}
            </p>
          ))}
          <p className="mt-4 text-ink-soft">{copy.priceLink(href)}</p>
        </div>
      </section>

      <section className="px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-7xl lg:pr-64">
          <Faq title={copy.faqTitle} items={page.faq} />
        </div>
      </section>

      </Sheet>
      <BookCall locale={locale} title={copy.ctaTitle} text={copy.ctaDescription} />
    </>
  );
}
