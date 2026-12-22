import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { SceneAnchor } from "@/components/scene";
import { BookCall } from "@/components/site/book-call";
import { Breadcrumb } from "@/components/site/breadcrumb";
import { Faq } from "@/components/site/faq";
import { HowWeBuild } from "@/components/site/how-we-build";
import { ReadAlso } from "@/components/site/read-also";
import { Sheet } from "@/components/site/section";
import { BannerScene, ServiceBanner } from "@/components/site/service-banner";
import { ServiceJsonLd, type ServiceJsonLdOffer } from "@/components/structured-data";
import { ROUTES } from "@/config/site";
import {
  OFFERS_LINK,
  SERVICE_FAQ_LINK,
  SERVICE_TARGETS,
  SERVICE_WORK_LINK,
  faqTheme,
} from "@/content/maillage";
import { OFFERS, type OfferDefinition, type OfferId, type ServiceId } from "@/content/pricing";
import {
  SERVICE_LIST,
  getService,
  getServiceBySlug,
  getServiceOfferIds,
  type ServiceDefinition,
} from "@/content/services";
import { getServiceContent } from "@/content/services/index";
import { LeadButton } from "@/features/lead";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { buildPageMetadata } from "@/lib/page-metadata";
import { getMessage } from "@/lib/site-messages";
import { notFoundMetadata } from "@/views/not-found";

const COPY = {
  fr: {
    next: "À voir ensuite",
    colon: " : ",
  },
  en: {
    next: "Up next",
    colon: ": ",
  },
} as const;

export function getServiceStaticParams(locale: SiteLocale) {
  return SERVICE_LIST.map((service) => ({ service: service.slug[locale] }));
}

export function serviceMetadata(locale: SiteLocale, slug: string): Metadata {
  const service = getServiceBySlug(slug, locale);
  if (!service) return notFoundMetadata(locale);

  const content = getServiceContent(service.id, locale);

  return buildPageMetadata({
    title: content.metaTitle,
    description: content.metaDescription,
    path: service.path,
    locale,
  });
}

/** Prix publics d'un service, tirés de `pricing.ts`, pour le JSON-LD. */
/** Offre du bouton de bannière : la seule du service, ou aucune. */
function bannerOfferId(id: ServiceId): OfferId | undefined {
  const offerIds = getServiceOfferIds(id);
  return offerIds.length === 1 ? offerIds[0] : undefined;
}

function serviceOffers(id: ServiceId, locale: SiteLocale): ServiceJsonLdOffer[] {
  return getServiceOfferIds(id).flatMap((offerId) => {
    const offer: OfferDefinition = OFFERS[offerId];
    if (offer.amountCents === null) return [];

    return [
      {
        name: offer.label[locale],
        amount: offer.amountCents / 100,
        currency: "EUR",
        minimum: offer.fromPrice || offer.minimum,
        unit:
          offer.billing === "monthly"
            ? ("month" as const)
            : offer.billing === "per-page"
              ? ("page" as const)
              : undefined,
      },
    ];
  });
}

/**
 * Libellé placé après les deux-points : minuscule initiale (« site internet »,
 * « réseaux et pubs »), sauf pour un sigle (« IA », « CRM »).
 */
function afterColon(label: string): string {
  const [first, second] = label;
  if (!first || !second || second !== second.toLowerCase()) return label;
  return first.toLowerCase() + label.slice(1);
}

/**
 * Service proposé dans « À voir ensuite » : `next` du registre, sauf s'il
 * désigne la page elle-même (le registre est typé, mais rien n'interdit
 * `next: <son propre id>`) ; on prend alors le service suivant dans l'ordre.
 */
function nextService(service: ServiceDefinition): ServiceDefinition {
  if (service.next !== service.id) return getService(service.next);
  const index = SERVICE_LIST.findIndex((item) => item.id === service.id);
  return SERVICE_LIST[(index + 1) % SERVICE_LIST.length];
}

/** Un mot composé (« back-office ») n'est jamais coupé à son trait d'union. */
function keepHyphens(title: string): ReactNode[] {
  return title.split(/(\S+-\S+)/).map((part, index) =>
    index % 2 ? (
      <span key={index} className="inline-block max-w-full">
        {part}
      </span>
    ) : (
      part
    )
  );
}

/**
 * Page d'un service. Composant serveur ; l'ordre des blocs est fixé ici, le
 * texte vient de `src/content/services/<id>.tsx`.
 */
export function ServiceView({ locale, slug }: { locale: SiteLocale; slug: string }) {
  const service = getServiceBySlug(slug, locale);
  if (!service) notFound();

  const content = getServiceContent(service.id, locale);
  const next = nextService(service);
  const href = linkLocalizer(locale);
  const t = (key: string) => getMessage(locale, key);
  const copy = COPY[locale];
  const crumbs = [
    { name: t("navigation.offers"), path: ROUTES.offers },
    { name: service.label[locale], path: service.path },
  ];
  const workLink = SERVICE_WORK_LINK[service.id][locale];

  return (
    <>
      <ServiceJsonLd
        path={href(service.path)}
        name={content.h1}
        serviceType={service.label[locale]}
        description={content.metaDescription}
        offers={serviceOffers(service.id, locale)}
      />
      <header className="relative isolate px-5 pb-12 pt-20 sm:px-8 sm:pt-28 lg:flex lg:min-h-[min(100svh,56rem)] lg:items-center lg:pb-14">
        <SceneAnchor id="entete" />
        <div className="mx-auto grid w-full max-w-7xl items-center gap-x-10 gap-y-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
          <div className="relative z-10">
            <Breadcrumb locale={locale} title={content.h1} crumbs={crumbs} />
            <h1 className="enter mt-2 max-w-[18ch] text-title lg:mt-4">
              {keepHyphens(content.h1)}
            </h1>
            <div className="rich mt-5 max-w-[46ch] text-lead text-mist lg:mt-7">{content.lead}</div>
            <LeadButton
              locale={locale}
              // Une offre n'est présélectionnée que si le service n'en a qu'une.
              offerId={bannerOfferId(service.id)}
              cta={`service-${service.id}-banniere`}
              label={t("navigation.book")}
              large
              className="mt-8"
            />
          </div>
          <div className="max-lg:order-first max-sm:-mx-5 lg:-mr-8">
            <ServiceBanner kind={service.banner} locale={locale} />
          </div>
        </div>
        <BannerScene kind={service.banner} locale={locale} />
      </header>

      <Sheet id="contenu">
        <div className="mx-auto max-w-(--container-sheet) px-5 py-section sm:px-8">
          <div className="space-y-20 lg:space-y-28">
            {content.sections.map((section) => (
              <section
                key={section.id}
                id={section.id}
                aria-labelledby={`${section.id}-titre`}
                className="grid scroll-mt-28 gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]"
              >
                <h2 id={`${section.id}-titre`} className="max-w-[16ch] text-title">
                  {section.title}
                </h2>
                <div className="rich max-w-[62ch]">{section.body}</div>
              </section>
            ))}
          </div>
        </div>
      </Sheet>

      <HowWeBuild locale={locale} />

      <Sheet id="questions">
        <div className="mx-auto max-w-(--container-sheet) space-y-20 px-5 py-section sm:px-8 lg:space-y-28">
          {content.proof ? (
            <section
              aria-labelledby="preuve-titre"
              className="rounded-xl bg-night-high p-7 sm:p-12"
            >
              <h2 id="preuve-titre" className="max-w-[24ch] text-title-sm">
                {content.proof.title}
              </h2>
              <div className="rich rich-wide mt-5">{content.proof.body}</div>
            </section>
          ) : null}

          <Faq
            title={t("offers.faq")}
            items={content.faq}
            more={{
              href: href(faqTheme(SERVICE_TARGETS[service.id].faqTheme)),
              label: SERVICE_FAQ_LINK[service.id][locale],
            }}
          />

          <ReadAlso service={service.id} locale={locale} />

          {service.id === "site-internet" ? (
            <p className="text-lead">
              {OFFERS_LINK[locale].before}
              <Link href={href(ROUTES.offers)} className="link">
                {OFFERS_LINK[locale].anchor}
              </Link>
              {OFFERS_LINK[locale].after}
            </p>
          ) : null}

          <p className="text-lead">
            {workLink.before}
            <Link href={href(ROUTES.work)} className="link">
              {workLink.anchor}
            </Link>
            {workLink.after}
          </p>

          <p className="text-lead">
            <span className="font-bold">
              {copy.next}
              {copy.colon}
              {afterColon(next.label[locale])}.
            </span>{" "}
            <Link href={href(next.path)} className="link">
              {next.description[locale].replace(/\.$/, "")}
            </Link>
            .
          </p>
        </div>
      </Sheet>

      <BookCall locale={locale} title={content.closing.title}>
        {content.closing.body}
      </BookCall>
    </>
  );
}
