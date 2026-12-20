import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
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
import {
  DEPOSIT_RATE,
  PRICING_PATH,
  SERVICE_PATHS,
  SITE_CRM_DELIVERY_BUSINESS_DAYS,
  SITE_DELIVERY_BUSINESS_DAYS,
  formatOfferPrice,
  formatPercent,
} from "@/content/pricing";
import { LeadButton } from "@/features/lead";
import { type SiteLocale } from "@/i18n/locale";
import { getArticleByKey } from "@/lib/content/blog";
import { buildPageMetadata } from "@/lib/page-metadata";
import { linkLocalizer } from "@/lib/localized-routes";
import { getMessage } from "@/lib/site-messages";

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

/**
 * Ancres des liens vers les pages service, variées d'une page métier à
 * l'autre (choisies par la position de la page dans la liste).
 */
const SITE_ANCHORS = {
  fr: ["notre offre de site internet", "la page Création de site internet", "notre page Site internet"],
  en: ["our website offer", "our website design page", "our Website page"],
} as const;
const CRM_ANCHORS = {
  fr: ["un CRM sur mesure", "un back-office relié au site", "notre CRM et back-office"],
  en: ["a custom CRM", "a back office connected to the website", "our CRM and back office"],
} as const;

/**
 * Ancres vers les Tarifs et les Réalisations, variées de la même façon : une
 * même phrase ne revient pas sur plus de quatre pages métier.
 */
const PREPARE_PRICING_ANCHORS = {
  fr: ["le tableau des tarifs", "le détail des offres et des prix", "notre grille de prix"],
  en: ["our pricing overview", "the details of our offers and prices", "our price grid"],
} as const;
const PRICE_PRICING_ANCHORS = {
  fr: ["le comparatif des tarifs", "la grille complète des tarifs", "le détail de chaque tarif"],
  en: ["the pricing comparison", "the full pricing grid", "the details of each price"],
} as const;
const WORK_ANCHORS = {
  fr: ["nos réalisations", "les sites et outils construits par l'agence", "des projets menés par Sitekept"],
  en: ["our work", "the websites and tools built by the agency", "projects carried out by Sitekept"],
} as const;

function pick<T>(items: readonly T[], index: number): T {
  return items[index % items.length];
}

/** Phrase ajoutée à la description de chaque page : délai et prix du site. */
function siteOfferSentence(locale: SiteLocale): string {
  const price = formatOfferPrice("site", locale);
  return locale === "fr"
    ? `Site livré en ${SITE_DELIVERY_BUSINESS_DAYS}${NBSP}jours ouvrés, ${price}.`
    : `Website delivered in ${SITE_DELIVERY_BUSINESS_DAYS} business days, ${price}.`;
}

const COPY = {
  fr: {
    breadcrumbOffers: "Offres",
    intentTitle: "Ce que cherchent vos clients, et dans quel état d'esprit",
    intentIntro: (label: string) =>
      `Toutes les visites ne se valent pas. Un site efficace pour ${label} répond aux trois situations qui amènent réellement quelqu'un à vous chercher.`,
    mustDoTitle: "Ce que votre site doit faire",
    prepareTitle: "Ce qu'il faut préparer pour tenir le délai",
    prepareIntro: `Le site est livré en ${SITE_DELIVERY_BUSINESS_DAYS}${NBSP}jours ouvrés, comptés à partir de la réception de l'acompte et de vos contenus. C'est presque toujours la préparation des éléments ci-dessous, et non le développement, qui détermine la date de mise en ligne.`,
    prepareNote: (href: LinkFn, index: number): ReactNode => (
      <>
        La rédaction complète des textes et les photographies ne sont pas
        comprises dans le tarif de base&nbsp;; ce qui est inclus est précisé
        dans{" "}
        <Link href={href(PRICING_PATH)} className={linkClassName}>
          {pick(PREPARE_PRICING_ANCHORS.fr, index)}
        </Link>
        .
      </>
    ),
    seeAlso: (href: LinkFn, index: number): ReactNode => (
      <>
        Voir aussi{" "}
        <Link href={href(ROUTES.work)} className={linkClassName}>
          {pick(WORK_ANCHORS.fr, index)}
        </Link>
        .
      </>
    ),
    priceTitle: (label: string) =>
      `Combien coûte un site pour ${label}${NBSP}?`,
    priceParagraphs: (href: LinkFn, index: number): ReactNode[] => [
      <>
        Le site internet est proposé {formatOfferPrice("site", "fr")}, livré
        en {SITE_DELIVERY_BUSINESS_DAYS}
        {NBSP}jours ouvrés. C&apos;est un paiement unique, avec{" "}
        {formatPercent(DEPOSIT_RATE, "fr")} à la commande et le solde à la
        livraison{NBSP}: il n&apos;y a pas d&apos;abonnement à régler pour que le
        site reste en ligne. Le nom de domaine et l&apos;hébergement sont à
        votre nom. La maintenance est en option, à partir de{" "}
        {formatOfferPrice("maintenance-essentiel", "fr")}. Tout est détaillé
        sur{" "}
        <Link href={href(SERVICE_PATHS["site-internet"])} className={linkClassName}>
          {pick(SITE_ANCHORS.fr, index)}
        </Link>
        .
      </>,
      "Ce tarif couvre la conception, le développement, la mise en ligne et une structure optimisée pour le référencement. Il ne couvre pas la rédaction complète de vos textes, les photographies, ni les fonctionnalités sur mesure — boutique, réservation propre, espace client — qui font l'objet d'un devis séparé.",
      <>
        Pour suivre vos demandes, vos devis et vos rendez-vous au même endroit,
        le site peut être livré avec{" "}
        <Link href={href(SERVICE_PATHS["crm-back-office"])} className={linkClassName}>
          {pick(CRM_ANCHORS.fr, index)}
        </Link>
        {NBSP}: le site{NBSP}+ CRM est à {formatOfferPrice("site-crm", "fr")}, livré
        en {SITE_CRM_DELIVERY_BUSINESS_DAYS}
        {NBSP}jours ouvrés.
      </>,
    ],
    priceLink: (href: LinkFn, index: number): ReactNode => (
      <>
        Le détail de ce qui est inclus, les modalités de paiement et la
        comparaison entre paiement unique et abonnement figurent dans{" "}
        <Link href={href(PRICING_PATH)} className={linkClassName}>
          {pick(PRICE_PRICING_ANCHORS.fr, index)}
        </Link>
        .
      </>
    ),
    guideLabel: `Pour aller plus loin${NBSP}:`,
    faqTitle: "Questions fréquentes",
    ctaTitle: "Parlons de votre site",
    ctaDescription: `Réservez un appel${NBSP}: décrivez votre activité et ce que vous attendez du site. On revient vers vous avec un cadre précis${NBSP}: ce qui est inclus, le délai et le prix.`,
  },
  en: {
    breadcrumbOffers: "Offers",
    intentTitle: "What your customers are looking for, and the mindset they are in",
    intentIntro: (label: string) =>
      `Not all visits are equal. An effective website for ${label} covers the three situations that actually lead someone to look for you.`,
    mustDoTitle: "What your website needs to do",
    prepareTitle: "What to prepare to keep to the timeline",
    prepareIntro: `The website is delivered in ${SITE_DELIVERY_BUSINESS_DAYS} business days, counted from when we receive the deposit and your content. It is almost always the preparation of the items below, not the development work, that determines the launch date.`,
    prepareNote: (href: LinkFn, index: number): ReactNode => (
      <>
        Full copywriting and photography are not included in the base price;
        what is included is set out in{" "}
        <Link href={href(PRICING_PATH)} className={linkClassName}>
          {pick(PREPARE_PRICING_ANCHORS.en, index)}
        </Link>
        .
      </>
    ),
    seeAlso: (href: LinkFn, index: number): ReactNode => (
      <>
        See also{" "}
        <Link href={href(ROUTES.work)} className={linkClassName}>
          {pick(WORK_ANCHORS.en, index)}
        </Link>
        .
      </>
    ),
    priceTitle: (label: string) =>
      `How much does a website for ${label} cost?`,
    priceParagraphs: (href: LinkFn, index: number): ReactNode[] => [
      <>
        The website is priced {formatOfferPrice("site", "en")} and delivered in{" "}
        {SITE_DELIVERY_BUSINESS_DAYS} business days. It is a one-time payment,
        with {formatPercent(DEPOSIT_RATE, "en")} when you order and the balance
        on delivery: there is no subscription to pay to keep the website online.
        The domain name and the hosting are in your name. Maintenance is
        optional, from {formatOfferPrice("maintenance-essentiel", "en")}. The
        details are on{" "}
        <Link href={href(SERVICE_PATHS["site-internet"])} className={linkClassName}>
          {pick(SITE_ANCHORS.en, index)}
        </Link>
        .
      </>,
      "This price covers design, development, launch and an SEO-friendly structure. It does not cover full copywriting, photography or custom features — an online store, your own booking system, a client portal — which are quoted separately.",
      <>
        To track your requests, quotes and appointments in one place, the
        website can come with{" "}
        <Link href={href(SERVICE_PATHS["crm-back-office"])} className={linkClassName}>
          {pick(CRM_ANCHORS.en, index)}
        </Link>
        : the website{NBSP}+ CRM is {formatOfferPrice("site-crm", "en")}, delivered
        in {SITE_CRM_DELIVERY_BUSINESS_DAYS} business days.
      </>,
    ],
    priceLink: (href: LinkFn, index: number): ReactNode => (
      <>
        The details of what is included, the payment terms and a comparison
        between a one-time payment and a subscription are in{" "}
        <Link href={href(PRICING_PATH)} className={linkClassName}>
          {pick(PRICE_PRICING_ANCHORS.en, index)}
        </Link>
        .
      </>
    ),
    guideLabel: "Further reading:",
    faqTitle: "Frequently asked questions",
    ctaTitle: "Let's talk about your website",
    ctaDescription:
      "Book a call: tell us about your business and what you expect from your website. We will come back to you with a precise outline: what is included, the timeline and the price.",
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
    description: `${page.seoDescription} ${siteOfferSentence(locale)}`,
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
  const pageIndex = metierPages.findIndex((item) => item.slug === page.slug);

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
          <LeadButton
            locale={locale}
            cta={`metier-${page.slug}`}
            offerId="site"
            label={getMessage(locale, "navigation.book")}
          />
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
          <p className="mt-8 text-ink-soft">{copy.prepareNote(href, pageIndex)}</p>
        </div>
      </section>

      <section className="px-5 py-12 sm:px-8 sm:py-16">
        <div className="mx-auto max-w-7xl lg:pr-64">
          <p className="text-base text-ink-soft">{copy.seeAlso(href, pageIndex)}</p>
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
          {copy.priceParagraphs(href, pageIndex).map((paragraph, index) => (
            <p key={index} className="mt-4 text-ink-soft">
              {paragraph}
            </p>
          ))}
          <p className="mt-4 text-ink-soft">{copy.priceLink(href, pageIndex)}</p>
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
