import Link from "next/link";
import { Check, X } from "lucide-react";
import { ROUTES } from "@/config/site";
import {
  OFFERS,
  SERVICE_PATHS,
  annualMonthlyEquivalentCents,
  formatPerMonth,
  offerPriceParts,
  type ComparisonCell,
  type OfferDefinition,
  type OfferId,
  type OfferPriceParts,
} from "@/content/pricing";
import { LeadButton } from "@/features/lead";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { getMessage } from "@/lib/site-messages";
import { cn } from "@/lib/utils";
import { getPricingCopy } from "./copy";

/** Origine transmise par tous les boutons de la page (`?origine=tarifs`). */
const CTA_ORIGIN = "tarifs";

/**
 * Coche verte (inclus) ou croix grise (non inclus), avec le mot lu par les
 * lecteurs d'écran. Une cellule de texte est incluse : la coche, puis le texte.
 */
export function Mark({
  cell,
  locale,
  className,
}: {
  cell: ComparisonCell;
  locale: SiteLocale;
  className?: string;
}) {
  const copy = getPricingCopy(locale);
  const included = cell !== false;
  const Icon = included ? Check : X;

  return (
    <span className={cn("inline-flex items-start gap-2", className)}>
      <Icon
        aria-hidden="true"
        strokeWidth={3}
        className={cn(
          "mt-[0.12em] size-[1.375rem] shrink-0",
          included ? "pricing-yes" : "pricing-no"
        )}
      />
      <span className="sr-only">{included ? copy.included : copy.notIncluded}</span>
      {typeof cell === "object" ? (
        <span className="font-semibold">{cell[locale]}</span>
      ) : null}
    </span>
  );
}

function PriceLine({ parts, large }: { parts: OfferPriceParts; large: boolean }) {
  // « /mois » se colle au montant ; « par page » en est séparé par une espace.
  const glued = parts.suffix?.startsWith("/");

  return (
    <span className="block first-letter:uppercase">
      {parts.prefix ? (
        <span className="block text-base font-semibold">{parts.prefix}</span>
      ) : null}
      <span
        data-price
        className={cn(
          "whitespace-nowrap font-extrabold tracking-tight",
          large ? "text-title" : "text-title-sm"
        )}
      >
        {parts.amount}
      </span>
      {parts.suffix ? (
        <span className="whitespace-nowrap font-bold">
          {glued ? "" : " "}
          {parts.suffix}
        </span>
      ) : null}
    </span>
  );
}

/**
 * Prix d'une offre. Pour un abonnement payable à l'année, les deux prix sont
 * dans le HTML : le mensuel (`when-monthly`, affiché par défaut) et l'annuel
 * avec son équivalent par mois (`when-annual`). Le sélecteur de la page choisit
 * lequel montrer, en CSS seul (`pricing.css`).
 */
export function OfferPrice({
  id,
  locale,
  large = false,
}: {
  id: OfferId;
  locale: SiteLocale;
  large?: boolean;
}) {
  const offer: OfferDefinition = OFFERS[id];
  const monthly = offerPriceParts(id, locale);

  if (!offer.annualAllowed || offer.amountCents === null) {
    return <PriceLine parts={monthly} large={large} />;
  }

  const copy = getPricingCopy(locale);
  const perMonth = formatPerMonth(
    annualMonthlyEquivalentCents(offer.amountCents),
    locale
  );

  return (
    <>
      <span className="when-monthly block">
        <PriceLine parts={monthly} large={large} />
      </span>
      <span className="when-annual block">
        <PriceLine parts={offerPriceParts(id, locale, "annual")} large={large} />
        <span className="mt-1 block text-base font-semibold">
          {copy.billing.equivalent(perMonth)}
        </span>
      </span>
    </>
  );
}

/**
 * Les deux actions d'une offre : « Choisir cette offre » (ou « Réserver un
 * appel » pour une offre sur devis) et « En savoir plus », vers la page du
 * service auquel l'offre appartient.
 */
export function OfferActions({
  id,
  locale,
  className,
}: {
  id: OfferId;
  locale: SiteLocale;
  className?: string;
}) {
  const copy = getPricingCopy(locale);
  const offer: OfferDefinition = OFFERS[id];
  const href = linkLocalizer(locale);
  const action =
    offer.billing === "quote" ? getMessage(locale, "navigation.book") : copy.choose;
  // Le SEO / GEO / AEO a sa propre page ; les autres offres mènent à leur service.
  const learnMorePath = id === "seo-geo" ? ROUTES.visibility : SERVICE_PATHS[offer.service];

  return (
    <div className={cn("flex flex-col items-start gap-1", className)}>
      <LeadButton
        locale={locale}
        cta={CTA_ORIGIN}
        offerId={id}
        label={action}
        accessibleLabel={copy.actionFor(action, offer.label[locale])}
        className="w-full px-4"
      />
      <Link
        href={href(learnMorePath)}
        className="link inline-flex min-h-11 items-center"
      >
        {copy.learnMore}
        <span className="sr-only">{copy.learnMoreAbout(offer.label[locale])}</span>
      </Link>
    </div>
  );
}
