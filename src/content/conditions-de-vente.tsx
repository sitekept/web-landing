import Link from "next/link";
import type { ReactNode } from "react";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import {
  ADS_BUDGET_RATE,
  ANNUAL_DISCOUNT,
  DEPOSIT_RATE,
  OFFERS,
  PRICING_PATH,
  SERVICE_PATHS,
  SITE_CRM_DELIVERY_BUSINESS_DAYS,
  SITE_DELIVERY_BUSINESS_DAYS,
  SOCIAL_AUTOMATION_FREE_MAINTENANCE_MONTHS,
  SOCIAL_AUTOMATION_SETUP_BUSINESS_DAYS,
  adsMonthlyFeeCents,
  annualTotalCents,
  formatEuro,
  formatOfferPrice,
  formatPercent,
} from "@/content/pricing";

/**
 * Contenu de la page « Conditions de vente », en français et en anglais.
 *
 * Tous les montants et délais viennent de `src/content/pricing.ts` : aucun
 * chiffre n'est écrit à la main ici. La partie juridique de la société reste
 * dans les mentions légales.
 */

export interface ConditionsSection {
  /** Ancre HTML, identique en FR et en EN. */
  id: string;
  title: string;
  /** `<p>`, `<ul>`, `<li>`, `<strong>` et liens internes uniquement. */
  body: ReactNode;
}

export interface ConditionsContent {
  metaTitle: string;
  metaDescription: string;
  h1: string;
  intro: ReactNode;
  sections: ConditionsSection[];
}

const NBSP = "\u00a0";

/** Exemple de budget pub utilisé dans la section `pubs` (3 000 €). */
const ADS_EXAMPLE_BUDGET_CENTS = 300000;

/** Abonnement utilisé pour l'exemple de paiement annuel. */
const ANNUAL_EXAMPLE_OFFER = OFFERS["seo-geo"];

function frDays(count: number): string {
  return `${count}${NBSP}jours ouvrés`;
}

function enDays(count: number): string {
  return `${count} business days`;
}

function getFrenchContent(): ConditionsContent {
  const href = linkLocalizer("fr");
  const price = (id: keyof typeof OFFERS) => formatOfferPrice(id, "fr");
  const deposit = formatPercent(DEPOSIT_RATE, "fr");
  const discount = formatPercent(ANNUAL_DISCOUNT, "fr");
  const adsRate = formatPercent(ADS_BUDGET_RATE, "fr");
  const exampleMonthly = ANNUAL_EXAMPLE_OFFER.amountCents;

  return {
    metaTitle: "Conditions de vente | Sitekept",
    metaDescription:
      "Conditions de vente de Sitekept : délais en jours ouvrés, paiement, contenu des offres site, CRM, maintenance, SEO, réseaux sociaux et publicités.",
    h1: "Conditions de vente",
    intro: (
      <p>
        Cette page détaille ce que comprend chaque offre, les délais et la façon
        de payer. Les prix de toutes les offres sont réunis dans{" "}
        <Link href={href(PRICING_PATH)}>la grille des prix</Link>.
      </p>
    ),
    sections: [
      {
        id: "delais",
        title: "Délais",
        body: <p>Tous les délais annoncés se comptent en jours ouvrés.</p>,
      },
      {
        id: "paiement",
        title: "Paiement des sites et des CRM",
        body: (
          <p>
            Pour un site ou un CRM, vous réglez {deposit} à la commande, puis le
            solde à la livraison.
          </p>
        ),
      },
      {
        id: "site-internet",
        title: `Site internet (${price("site")})`,
        body: (
          <>
            <p>
              Le site compte 5 pages&nbsp;: accueil, services, à propos, contact et
              une page de votre choix. Il est livré en{" "}
              <strong>{frDays(SITE_DELIVERY_BUSINESS_DAYS)}</strong>.
            </p>
            <p>
              Les échanges avec vous ont lieu pendant ces{" "}
              {frDays(SITE_DELIVERY_BUSINESS_DAYS)}. Après la livraison, toute
              modification est sur devis. Les pages en plus sont aussi sur
              devis.
            </p>
            <p>Si vous partez de zéro, ces étapes sont comprises&nbsp;:</p>
            <ul>
              <li>l&apos;aide pour trouver le nom de domaine&nbsp;;</li>
              <li>
                les démarches d&apos;achat du domaine, qui est payé par vous et
                enregistré à votre nom&nbsp;;
              </li>
              <li>la création du logo&nbsp;;</li>
              <li>l&apos;aide pour la direction artistique&nbsp;;</li>
              <li>la mise en ligne, jusqu&apos;en production.</li>
            </ul>
            <p>
              L&apos;hébergement est à votre nom. L&apos;offre gratuite de
              l&apos;hébergeur suffit souvent&nbsp;; sinon, il est payé par vous. Le
              site vous appartient. Le détail de l&apos;offre est sur la page{" "}
              <Link href={href(SERVICE_PATHS["site-internet"])}>
                création de site internet
              </Link>
              .
            </p>
          </>
        ),
      },
      {
        id: "site-crm",
        title: `Site + CRM (${price("site-crm")})`,
        body: (
          <>
            <p>
              Le site et son CRM sont livrés en{" "}
              <strong>{frDays(SITE_CRM_DELIVERY_BUSINESS_DAYS)}</strong>. Les
              échanges avec vous ont lieu pendant la réalisation&nbsp;; après la
              livraison, les modifications sont sur devis.
            </p>
            <p>Sont compris 6 modules&nbsp;:</p>
            <ul>
              <li>contacts et leads&nbsp;;</li>
              <li>demandes du formulaire&nbsp;;</li>
              <li>devis&nbsp;;</li>
              <li>agenda des rendez-vous&nbsp;;</li>
              <li>tableau de bord&nbsp;;</li>
              <li>relances par mail.</li>
            </ul>
            <p>
              Sont compris aussi la reprise de vos données existantes, une seule
              fois (par exemple un fichier Excel), et jusqu&apos;à 3 comptes
              utilisateurs. Vous pouvez échanger n&apos;importe quel module
              compris contre un autre. Un module en plus (stocks, commandes,
              factures, etc.) est sur devis.
            </p>
            <p>
              Le CRM est en principe installé sur un sous-domaine de votre site&nbsp;;
              un autre domaine est à votre charge. Le code et les données vous
              appartiennent. Pour voir ce qu&apos;un CRM peut faire, consultez la
              page{" "}
              <Link href={href(SERVICE_PATHS["crm-back-office"])}>
                CRM et back-office sur mesure
              </Link>
              .
            </p>
          </>
        ),
      },
      {
        id: "3d",
        title: `3D immersive (${price("3d")})`,
        body: (
          <p>
            Chaque page en 3D compte au maximum 3 modèles 3D et 5 animations
            entre eux.
          </p>
        ),
      },
      {
        id: "ia-automatisation",
        title: "IA et automatisation",
        body: (
          <>
            <p>
              Chaque projet fait l&apos;objet d&apos;un devis, établi après un
              appel, qui fixe son délai et son périmètre.
            </p>
            <p>
              Les frais d&apos;usage (IA, WhatsApp, minutes d&apos;appel, etc.)
              sont payés à part, par vous.
            </p>
          </>
        ),
      },
      {
        id: "maintenance",
        title: "Maintenance (optionnelle)",
        body: (
          <>
            <p>Trois formules au choix&nbsp;:</p>
            <ul>
              <li>
                <strong>Essentiel, {price("maintenance-essentiel")}</strong>&nbsp;:
                1 modification par mois et un contrôle du site. Cette formule ne
                couvre pas la maintenance du CRM.
              </li>
              <li>
                <strong>Pro, {price("maintenance-pro")}</strong>&nbsp;: 3
                modifications par mois, des sauvegardes, la maintenance du CRM
                avec une modification du CRM par mois, et un rapport mensuel.
              </li>
              <li>
                <strong>Premium, {price("maintenance-premium")}</strong>&nbsp;:
                jusqu&apos;à 5 modifications par mois, la maintenance du CRM avec
                des améliorations possibles validées au préalable, une réponse
                prioritaire et un rapport mensuel. Un nouveau module est sur
                devis.
              </li>
            </ul>
            <p>
              Une modification, c&apos;est un changement sur une page existante&nbsp;:
              un texte, une image, un prix, un horaire. Une nouvelle page ou une
              nouvelle fonctionnalité est sur devis. Les modifications non
              utilisées dans le mois sont perdues.
            </p>
            <p>
              La maintenance est sans engagement et résiliable chaque mois, sauf
              si vous avez choisi le paiement annuel.
            </p>
          </>
        ),
      },
      {
        id: "seo-geo",
        title: `SEO / GEO / AEO (${price("seo-geo")})`,
        body: (
          <>
            <p>
              L&apos;abonnement comprend le suivi technique du site, une page ou
              un article optimisé par mois et un rapport mensuel.
            </p>
            <p>
              Aucune position n&apos;est garantie, ni sur Google ni dans les
              réponses des IA&nbsp;: on s&apos;engage sur le travail fourni. Il
              n&apos;y a pas de durée minimum, sauf si vous avez choisi le
              paiement annuel&nbsp;; les résultats se voient en général après
              quelques mois.
            </p>
          </>
        ),
      },
      {
        id: "reseaux",
        title: "Réseaux sociaux",
        body: (
          <>
            <p>
              <strong>
                Automatisation ({price("reseaux-automatisation")})
              </strong>
              &nbsp;: mise en place en {frDays(SOCIAL_AUTOMATION_SETUP_BUSINESS_DAYS)}.
              On crée vos pages Facebook, Instagram et TikTok, et une interface
              de publication&nbsp;: IA avec validation humaine, chaque contenu et
              chaque publication étant validés avant de partir.{" "}
              {SOCIAL_AUTOMATION_FREE_MAINTENANCE_MONTHS} mois de maintenance de
              l&apos;outil sont offerts, sauf si vous l&apos;avez modifié
              vous-même.
            </p>
            <p>Packs de contenus créés par l&apos;agence&nbsp;:</p>
            <ul>
              <li>
                <strong>Essentiel, {price("contenus-essentiel")}</strong>&nbsp;: 10
                posts par mois, soit 1 tous les 3 jours, chaque post étant repris
                en story.
              </li>
              <li>
                <strong>Pro, {price("contenus-pro")}</strong>&nbsp;: 15 posts par
                mois, des stories et un rapport mensuel.
              </li>
              <li>
                <strong>Premium, {price("contenus-premium")}</strong>&nbsp;: 20 posts
                par mois, des stories, les réponses aux commentaires, un rapport
                mensuel et un traitement prioritaire.
              </li>
            </ul>
            <p>
              Un post, c&apos;est un visuel et son texte, que vous validez avant
              publication. Les posts non utilisés dans le mois sont perdus. Les
              packs sont sans engagement, sauf si vous avez choisi le paiement
              annuel, et le budget pub n&apos;est jamais compris.
            </p>
          </>
        ),
      },
      {
        id: "pubs",
        title: "Publicités payantes",
        body: (
          <>
            <p>
              La gestion coûte {price("pubs")}, ou {adsRate} du budget pub si ce
              montant est plus élevé. Exemple&nbsp;: pour{" "}
              {formatEuro(ADS_EXAMPLE_BUDGET_CENTS, "fr")} de budget pub sur le
              mois, la gestion coûte{" "}
              {formatEuro(adsMonthlyFeeCents(ADS_EXAMPLE_BUDGET_CENTS), "fr")}{" "}
              pour ce mois.
            </p>
            <p>
              Elle est facturée au mois, payée en début de mois, et sans
              engagement. Les comptes pub restent à votre nom, et vous payez les
              plateformes en direct. Les visuels des pubs sont compris.
            </p>
            <p>
              Aucun résultat n&apos;est garanti&nbsp;: on s&apos;engage sur la
              gestion.
            </p>
          </>
        ),
      },
      {
        id: "paiement-annuel",
        title: "Paiement annuel",
        body: (
          <>
            <p>
              Les abonnements de maintenance, de SEO / GEO / AEO et les packs de
              contenus peuvent être payés en une fois pour l&apos;année, avec{" "}
              {discount} de remise. Le paiement annuel ne s&apos;applique pas à
              la gestion des pubs.
            </p>
            <p>
              Exemple&nbsp;: le SEO / GEO / AEO à {price("seo-geo")} revient à{" "}
              {formatEuro(exampleMonthly * 12, "fr")} sur douze mois&nbsp;; en
              paiement annuel, il revient à{" "}
              {formatEuro(annualTotalCents(exampleMonthly), "fr")} pour
              l&apos;année.
            </p>
          </>
        ),
      },
    ],
  };
}

function getEnglishContent(): ConditionsContent {
  const href = linkLocalizer("en");
  const price = (id: keyof typeof OFFERS) => formatOfferPrice(id, "en");
  const deposit = formatPercent(DEPOSIT_RATE, "en");
  const discount = formatPercent(ANNUAL_DISCOUNT, "en");
  const adsRate = formatPercent(ADS_BUDGET_RATE, "en");
  const exampleMonthly = ANNUAL_EXAMPLE_OFFER.amountCents;

  return {
    metaTitle: "Terms of sale | Sitekept",
    metaDescription:
      "Sitekept terms of sale: timelines in business days, payment, and what each offer includes: website, CRM, maintenance, SEO, social media and ads.",
    h1: "Terms of sale",
    intro: (
      <p>
        This page sets out what each offer includes, the timelines and how
        payment works. Prices for every offer are listed in{" "}
        <Link href={href(PRICING_PATH)}>the price grid</Link>.
      </p>
    ),
    sections: [
      {
        id: "delais",
        title: "Timelines",
        body: <p>All stated timelines are counted in business days.</p>,
      },
      {
        id: "paiement",
        title: "Payment for websites and CRMs",
        body: (
          <p>
            For a website or a CRM, you pay {deposit} when you order and the
            balance on delivery.
          </p>
        ),
      },
      {
        id: "site-internet",
        title: `Website (${price("site")})`,
        body: (
          <>
            <p>
              The website has 5 pages: home, services, about, contact and one
              page of your choice. It is delivered in{" "}
              <strong>{enDays(SITE_DELIVERY_BUSINESS_DAYS)}</strong>.
            </p>
            <p>
              We work with you during those{" "}
              {enDays(SITE_DELIVERY_BUSINESS_DAYS)}. After delivery, any change
              is quoted separately. Extra pages are quoted too.
            </p>
            <p>If you are starting from scratch, these steps are included:</p>
            <ul>
              <li>help finding a domain name;</li>
              <li>
                handling the domain purchase, which you pay for and which is
                registered in your name;
              </li>
              <li>designing the logo;</li>
              <li>help with the art direction;</li>
              <li>putting the site live, all the way to production.</li>
            </ul>
            <p>
              Hosting is in your name. The host&apos;s free plan is often
              enough; if not, you pay for it. The website belongs to you. The
              full offer is described on the{" "}
              <Link href={href(SERVICE_PATHS["site-internet"])}>
                website design page
              </Link>
              .
            </p>
          </>
        ),
      },
      {
        id: "site-crm",
        title: `Website + CRM (${price("site-crm")})`,
        body: (
          <>
            <p>
              The website and its CRM are delivered in{" "}
              <strong>{enDays(SITE_CRM_DELIVERY_BUSINESS_DAYS)}</strong>. We
              work with you while it is being built; after delivery, changes
              are quoted separately.
            </p>
            <p>6 modules are included:</p>
            <ul>
              <li>contacts and leads;</li>
              <li>form requests;</li>
              <li>quotes;</li>
              <li>appointment calendar;</li>
              <li>dashboard;</li>
              <li>email follow-ups.</li>
            </ul>
            <p>
              Also included: a one-time import of your existing data (for
              example an Excel file) and up to 3 user accounts. You can swap any
              included module for another one. An extra module (stock, orders,
              invoices, etc.) is quoted separately.
            </p>
            <p>
              The CRM normally sits on a subdomain of your website; a different
              domain is at your expense. The code and the data belong to you.
              To see what a CRM can do, visit the{" "}
              <Link href={href(SERVICE_PATHS["crm-back-office"])}>
                custom CRM and back office page
              </Link>
              .
            </p>
          </>
        ),
      },
      {
        id: "3d",
        title: `Immersive 3D (${price("3d")})`,
        body: (
          <p>
            Each 3D page has up to three 3D models and five animations between them.
          </p>
        ),
      },
      {
        id: "ia-automatisation",
        title: "AI and automation",
        body: (
          <>
            <p>
              Each project gets its own quote, drawn up after a call, which sets
              its timeline and scope.
            </p>
            <p>
              Usage costs (AI, WhatsApp, call minutes, etc.) are paid
              separately, by you.
            </p>
          </>
        ),
      },
      {
        id: "maintenance",
        title: "Maintenance (optional)",
        body: (
          <>
            <p>Three plans to choose from:</p>
            <ul>
              <li>
                <strong>Essential, {price("maintenance-essentiel")}</strong>: 1
                change per month and a website check. This plan does not cover
                CRM maintenance.
              </li>
              <li>
                <strong>Pro, {price("maintenance-pro")}</strong>: 3 changes per
                month, backups, CRM maintenance with one CRM change per month,
                and a monthly report.
              </li>
              <li>
                <strong>Premium, {price("maintenance-premium")}</strong>: up to
                5 changes per month, CRM maintenance with possible improvements
                approved in advance, priority response and a monthly report. A
                new module is quoted separately.
              </li>
            </ul>
            <p>
              A change means an edit to an existing page: a text, an image, a
              price, opening hours. A new page or a new feature is quoted
              separately. Changes not used within the month are lost.
            </p>
            <p>
              Maintenance has no commitment and can be cancelled each month,
              unless you chose annual payment.
            </p>
          </>
        ),
      },
      {
        id: "seo-geo",
        title: `SEO / GEO / AEO (${price("seo-geo")})`,
        body: (
          <>
            <p>
              The subscription covers technical monitoring of the website, one
              optimised page or article per month and a monthly report.
            </p>
            <p>
              No ranking is guaranteed, neither on Google nor in AI answers: we
              commit to the work. There is no minimum term, unless you chose
              annual payment; results usually show after a few months.
            </p>
          </>
        ),
      },
      {
        id: "reseaux",
        title: "Social media",
        body: (
          <>
            <p>
              <strong>
                Automation ({price("reseaux-automatisation")})
              </strong>
              : set up in {enDays(SOCIAL_AUTOMATION_SETUP_BUSINESS_DAYS)}. We
              create your Facebook, Instagram and TikTok pages, plus a
              publishing interface: AI with human approval, with every piece of
              content and every post approved before it goes out.{" "}
              {SOCIAL_AUTOMATION_FREE_MAINTENANCE_MONTHS} months of maintenance
              of the tool are free, unless you have changed it yourself.
            </p>
            <p>Content packs created by the agency:</p>
            <ul>
              <li>
                <strong>Essential, {price("contenus-essentiel")}</strong>: 10
                posts per month, that is 1 every 3 days, each one reused as a
                story.
              </li>
              <li>
                <strong>Pro, {price("contenus-pro")}</strong>: 15 posts per
                month, stories and a monthly report.
              </li>
              <li>
                <strong>Premium, {price("contenus-premium")}</strong>: 20 posts
                per month, stories, replies to comments, a monthly report and
                priority handling.
              </li>
            </ul>
            <p>
              A post means one visual and its text, which you approve before it
              is published. Posts not used within the month are lost. The packs
              have no commitment, unless you chose annual payment, and the ad
              budget is never included.
            </p>
          </>
        ),
      },
      {
        id: "pubs",
        title: "Paid ads",
        body: (
          <>
            <p>
              Management costs {price("pubs")}, or {adsRate} of the ad budget if
              that amount is higher. Example: for{" "}
              {formatEuro(ADS_EXAMPLE_BUDGET_CENTS, "en")} of ad budget in a
              month, management costs{" "}
              {formatEuro(adsMonthlyFeeCents(ADS_EXAMPLE_BUDGET_CENTS), "en")}{" "}
              for that month.
            </p>
            <p>
              It is billed monthly, paid at the start of the month, with no
              commitment. The ad accounts stay in your name, and you pay the
              platforms directly. Ad visuals are included.
            </p>
            <p>No results are guaranteed: we commit to the management.</p>
          </>
        ),
      },
      {
        id: "paiement-annuel",
        title: "Annual payment",
        body: (
          <>
            <p>
              Maintenance, SEO / GEO / AEO and content pack subscriptions can be
              paid in one go for the year, with a {discount} discount. Annual
              payment does not apply to ads management.
            </p>
            <p>
              Example: SEO / GEO / AEO at {price("seo-geo")} comes to{" "}
              {formatEuro(exampleMonthly * 12, "en")} over twelve months; with
              annual payment, it comes to{" "}
              {formatEuro(annualTotalCents(exampleMonthly), "en")} for the year.
            </p>
          </>
        ),
      },
    ],
  };
}

export function getConditionsContent(locale: SiteLocale): ConditionsContent {
  return locale === "fr" ? getFrenchContent() : getEnglishContent();
}
