import Link from "next/link";
import { ROUTES } from "@/config/site";
import {
  DEPOSIT_RATE,
  OFFERS,
  SITE_CRM_DELIVERY_BUSINESS_DAYS,
  SITE_DELIVERY_BUSINESS_DAYS,
  formatOfferPrice,
  formatPercent,
} from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { businessDays } from "./format";
import type { ServiceContent } from "./types";

/**
 * Page service « Site internet », en français et en anglais.
 *
 * Le contenu de l'offre reprend les Conditions de vente (section
 * `site-internet`) ; la partie visibilité résume la page `/seo-geo`. Tous les
 * prix et délais viennent de `src/content/pricing.ts`.
 *
 * Liens internes dans les sections : 3 au plus (conditions de vente, page
 * SEO et GEO, page CRM). Les liens vers Réseaux et Tarifs sont dans `closing`.
 */

const NBSP = "\u00a0";

/** Valeurs tirées de `pricing.ts`, déjà mises en forme dans la langue. */
interface Figures {
  days: string;
  crmDays: string;
  price: string;
  deposit: string;
  maintenance: string;
  seoLabel: string;
  seoPrice: string;
  price3d: string;
}

type LinkFn = (frenchPath: string) => string;

export function getContent(locale: SiteLocale): ServiceContent {
  const href = linkLocalizer(locale);
  const figures: Figures = {
    days: businessDays(SITE_DELIVERY_BUSINESS_DAYS, locale),
    crmDays: businessDays(SITE_CRM_DELIVERY_BUSINESS_DAYS, locale),
    price: formatOfferPrice("site", locale),
    deposit: formatPercent(DEPOSIT_RATE, locale),
    maintenance: formatOfferPrice("maintenance-essentiel", locale),
    seoLabel: OFFERS["seo-geo"].label[locale],
    seoPrice: formatOfferPrice("seo-geo", locale),
    price3d: formatOfferPrice("3d", locale),
  };

  return locale === "en" ? english(href, figures) : french(href, figures);
}

function french(href: LinkFn, f: Figures): ServiceContent {
  return {
    metaTitle: "Création de site internet professionnel | Sitekept",
    metaDescription: `Création de site internet : 5 pages livrées en ${f.days}, logo, mise en ligne, domaine et hébergement à votre nom. Le site vous appartient.`,
    h1: "Votre site internet",
    lead: (
      <>
        <p>
          On conçoit et on met en ligne le site internet des indépendants,
          artisans, commerces et cabinets&nbsp;: 5 pages, livrées en {f.days}.
        </p>
        <p>
          Le nom de domaine et l&apos;hébergement sont à votre nom&nbsp;: le
          site vous appartient.
        </p>
      </>
    ),
    sections: [
      {
        id: "pourquoi",
        title: "Pourquoi avoir un site à vous",
        body: (
          <>
            <p>
              Une page sur un réseau social ou une fiche dans un annuaire
              restent chez quelqu&apos;un d&apos;autre&nbsp;: les règles y
              changent sans vous demander votre avis. Un site internet, lui,
              est à vous. Il vous apporte quatre choses.
            </p>
            <ul>
              <li>
                <strong>Un nom de domaine à vous.</strong> Une adresse qui
                porte le nom de votre activité, et que vous gardez même si vous
                changez de prestataire.
              </li>
              <li>
                <strong>Une identité.</strong> Votre logo, vos couleurs, vos
                mots&nbsp;: votre activité se présente comme vous l&apos;avez
                décidé, pas dans le gabarit d&apos;une plateforme.
              </li>
              <li>
                <strong>De la crédibilité.</strong> Un client qui hésite peut
                vérifier qui vous êtes&nbsp;: il trouve vos services, vos
                coordonnées et de quoi se décider.
              </li>
              <li>
                <strong>La propriété.</strong> Le nom de domaine et
                l&apos;hébergement sont à votre nom, et aucun abonnement
                n&apos;est imposé pour garder le site en ligne.
              </li>
            </ul>
          </>
        ),
      },
      {
        id: "compris",
        title: "Ce que comprend le site",
        body: (
          <>
            <p>
              Le site compte 5 pages&nbsp;: accueil, services, à propos,
              contact et une page de votre choix, par exemple la carte
              d&apos;un restaurant ou les logements d&apos;une activité de
              location courte durée. Il est livré en{" "}
              <strong>{f.days}</strong>, et les échanges avec vous ont lieu
              pendant ces {f.days}.
            </p>
            <p>Si vous partez de zéro, ces étapes sont comprises&nbsp;:</p>
            <ul>
              <li>
                l&apos;aide pour trouver le nom de domaine, puis les démarches
                d&apos;achat&nbsp;: il est payé par vous et enregistré à votre
                nom&nbsp;;
              </li>
              <li>la création du logo&nbsp;;</li>
              <li>l&apos;aide pour la direction artistique&nbsp;;</li>
              <li>la mise en ligne, jusqu&apos;en production.</li>
            </ul>
            <p>
              L&apos;hébergement est à votre nom. L&apos;offre gratuite de
              l&apos;hébergeur suffit souvent&nbsp;; sinon, il est payé par
              vous. Le détail figure dans les{" "}
              <Link href={href(`${ROUTES.conditions}#site-internet`)}>
                conditions de vente du site internet
              </Link>
              .
            </p>
          </>
        ),
      },
      {
        id: "fiche-google",
        title: "Le site et la fiche Google se renforcent",
        body: (
          <>
            <p>
              Si votre activité a une fiche Google Business, celle qui
              s&apos;affiche dans la recherche et sur Google Maps, le site et
              la fiche travaillent ensemble. La fiche renvoie vers le
              site&nbsp;; le site reprend, avec plus de détail, ce que la fiche
              annonce&nbsp;: vos services, vos horaires, vos coordonnées.
            </p>
            <p>
              Cette fiche compte pour le référencement sur Google (le SEO), et
              plus encore pour le GEO&nbsp;: le fait d&apos;être cité dans les
              réponses des assistants IA. Les mêmes informations aux deux
              endroits donnent une image cohérente de votre activité, à un
              moteur de recherche comme à une IA.
            </p>
          </>
        ),
      },
      {
        id: "seo-geo",
        title: "Un site construit pour Google et pour les IA",
        body: (
          <>
            <p>
              Le SEO consiste à apparaître dans une liste de résultats&nbsp;;
              le GEO, à être cité dans une réponse rédigée par une IA. Les deux
              reposent sur les mêmes fondations&nbsp;: un site que les robots
              peuvent explorer, rapide et clairement structuré.
            </p>
            <p>Chaque site est livré avec ces fondations en place&nbsp;:</p>
            <ul>
              <li>une structure de titres cohérente&nbsp;;</li>
              <li>un titre et une description propres à chaque page&nbsp;;</li>
              <li>
                une adresse canonique unique, un sitemap et un fichier
                robots.txt corrects&nbsp;;
              </li>
              <li>des données structurées qui décrivent votre activité&nbsp;;</li>
              <li>des images optimisées et un affichage rapide.</li>
            </ul>
            <p>
              Aucune position n&apos;est garantie, ni sur Google ni dans les
              réponses des IA&nbsp;: personne ne contrôle ces classements. On
              explique sur une page à part{" "}
              <Link href={href(ROUTES.visibility)}>
                comment un site devient visible sur Google et dans les réponses
                des IA
              </Link>
              . Pour continuer après la livraison, le suivi {f.seoLabel} coûte{" "}
              {f.seoPrice}&nbsp;: le suivi technique du site, une page ou un
              article optimisé par mois et un rapport mensuel.
            </p>
          </>
        ),
      },
      {
        id: "options",
        title: "Ce que vous pouvez ajouter ensuite",
        body: (
          <>
            <p>Le site de 5 pages est une base. Trois ajouts sont possibles.</p>
            <ul>
              <li>
                <strong>Un endroit où suivre les demandes.</strong> Un site qui
                reçoit des demandes a besoin d&apos;un endroit où les
                suivre&nbsp;: c&apos;est le rôle d&apos;
                <Link href={href(ROUTES.services["crm-back-office"])}>
                  un CRM relié au site
                </Link>
                , qui réunit les contacts, les demandes du formulaire, les
                devis et l&apos;agenda.
              </li>
              <li>
                <strong>La 3D immersive.</strong> Elle coûte {f.price3d}
                &nbsp;: chaque page en 3D compte au maximum 3 modèles 3D et 5
                animations entre eux.
              </li>
              <li>
                <strong>La maintenance.</strong> Après la livraison, toute
                modification est sur devis, comme les pages en plus. La
                maintenance, optionnelle, commence à {f.maintenance}&nbsp;: une
                modification par mois et un contrôle du site.
              </li>
            </ul>
          </>
        ),
      },
    ],
    proof: {
      title: "Ce que vous avez en main à la livraison",
      body: (
        <>
          <ul>
            <li>le site en ligne, en production, sur votre nom de domaine&nbsp;;</li>
            <li>le nom de domaine, enregistré à votre nom&nbsp;;</li>
            <li>l&apos;hébergement, sur un compte à votre nom&nbsp;;</li>
            <li>le dépôt du code, remis avec ses accès&nbsp;;</li>
            <li>votre logo, s&apos;il a été créé avec le site.</li>
          </ul>
          <p>
            Vous pouvez faire évoluer le site, changer de prestataire ou
            l&apos;héberger ailleurs sans repartir de zéro.
          </p>
        </>
      ),
    },
    faq: [
      {
        question: `Le site m'appartient-il vraiment${NBSP}?`,
        answer:
          "Oui. Le nom de domaine et l'hébergement sont à votre nom, et le dépôt du code vous est remis avec ses accès. Vous pouvez faire évoluer le site ou changer de prestataire sans repartir de zéro.",
      },
      {
        question: `En combien de temps le site est-il livré${NBSP}?`,
        answer: `Le site est livré en ${f.days}, et les échanges avec vous ont lieu pendant ces ${f.days}. Avec un CRM intégré, comptez ${f.crmDays}.`,
      },
      {
        question: `Qui achète et paie le nom de domaine${NBSP}?`,
        answer: `On vous aide à le trouver et on s'occupe des démarches d'achat. Il est payé par vous et enregistré à votre nom${NBSP}: vous en restez titulaire, quel que soit votre prestataire.`,
      },
      {
        question: `Faut-il payer l'hébergement en plus${NBSP}?`,
        answer: `L'hébergement est à votre nom. L'offre gratuite de l'hébergeur suffit souvent${NBSP}; sinon, il est payé par vous. On s'occupe de la mise en ligne, jusqu'en production.`,
      },
      {
        question: `Peut-on modifier le site après la livraison${NBSP}?`,
        answer: `Après la livraison, toute modification est sur devis, comme les pages en plus. La maintenance, optionnelle, commence à ${f.maintenance} et comprend une modification par mois${NBSP}: un texte, une image, un prix ou un horaire sur une page existante. Elle est sans engagement et résiliable chaque mois, sauf en paiement annuel.`,
      },
      {
        question: `Quelle différence avec un site en abonnement${NBSP}?`,
        answer: `Un site en abonnement se loue${NBSP}: vous payez chaque mois pour le garder en ligne, et l'arrêt de l'abonnement signifie en général l'arrêt du site. Ici, le site est payé une fois, ${f.price}, avec ${f.deposit} à la commande et le solde à la livraison, et il vous appartient. Les abonnements proposés, maintenance et suivi ${f.seoLabel}, sont optionnels.`,
      },
    ],
    closing: {
      title: "Parlons de votre site.",
      body: (
        <>
          <p>
            Le site internet est proposé {f.price}, avec {f.deposit} à la
            commande et le solde à la livraison.
          </p>
          <p>
            Une fois le site en ligne, il reste à y faire venir du
            monde&nbsp;: c&apos;est le rôle des{" "}
            <Link href={href(ROUTES.services["reseaux-sociaux-publicite"])}>
              réseaux sociaux et de la publicité
            </Link>
            . Le prix de chaque option figure dans{" "}
            <Link href={href(ROUTES.pricing)}>le détail de nos tarifs</Link>.
          </p>
        </>
      ),
    },
  };
}

function english(href: LinkFn, f: Figures): ServiceContent {
  return {
    metaTitle: "Professional website design | Sitekept",
    metaDescription: `Website design: 5 pages delivered in ${f.days}, logo, launch, domain name and hosting in your name. The website belongs to you.`,
    h1: "Your website",
    lead: (
      <>
        <p>
          We design and launch websites for freelancers, tradespeople, shops
          and professional practices: 5 pages, delivered in {f.days}.
        </p>
        <p>
          The domain name and the hosting are in your name: the website belongs
          to you.
        </p>
      </>
    ),
    sections: [
      {
        id: "pourquoi",
        title: "Why have a website of your own",
        body: (
          <>
            <p>
              A social media page or a directory listing sits on someone
              else&apos;s platform: the rules there change without asking you.
              A website is yours. It gives you four things.
            </p>
            <ul>
              <li>
                <strong>A domain name of your own.</strong> An address that
                carries the name of your business, and that you keep even if
                you change provider.
              </li>
              <li>
                <strong>An identity.</strong> Your logo, your colours, your
                words: your business is presented the way you decided, not
                inside a platform&apos;s template.
              </li>
              <li>
                <strong>Credibility.</strong> A customer who hesitates can
                check who you are: they find your services, your contact
                details and what they need to decide.
              </li>
              <li>
                <strong>Ownership.</strong> The domain name and the hosting are
                in your name, and no subscription is required to keep the
                website online.
              </li>
            </ul>
          </>
        ),
      },
      {
        id: "compris",
        title: "What the website includes",
        body: (
          <>
            <p>
              The website has 5 pages: home, services, about, contact and one
              page of your choice, for example a restaurant&apos;s menu or the
              properties of a short-term rental business. It is delivered in{" "}
              <strong>{f.days}</strong>, and we work with you during those{" "}
              {f.days}.
            </p>
            <p>If you are starting from scratch, these steps are included:</p>
            <ul>
              <li>
                help finding a domain name, then handling the purchase: you pay
                for it and it is registered in your name;
              </li>
              <li>designing the logo;</li>
              <li>help with the art direction;</li>
              <li>putting the site live, all the way to production.</li>
            </ul>
            <p>
              Hosting is in your name. The host&apos;s free plan is often
              enough; if not, you pay for it. The details are in the{" "}
              <Link href={href(`${ROUTES.conditions}#site-internet`)}>
                terms of sale for the website
              </Link>
              .
            </p>
          </>
        ),
      },
      {
        id: "fiche-google",
        title: "Your website and your Google listing work together",
        body: (
          <>
            <p>
              If your business has a Google Business Profile, the listing shown
              in search results and on Google Maps, the website and the listing
              reinforce each other. The listing points to the website; the
              website repeats, in more detail, what the listing says: your
              services, your opening hours, your contact details.
            </p>
            <p>
              That listing matters for ranking on Google (SEO), and even more
              for GEO: being cited in the answers of AI assistants. The same
              information in both places gives a consistent picture of your
              business, to a search engine and to an AI alike.
            </p>
          </>
        ),
      },
      {
        id: "seo-geo",
        title: "A website built for Google and for AI",
        body: (
          <>
            <p>
              SEO is about appearing in a list of results; GEO is about being
              cited in an answer written by an AI. Both rest on the same
              foundations: a website that crawlers can explore, that loads fast
              and is clearly structured.
            </p>
            <p>Every website is delivered with these foundations in place:</p>
            <ul>
              <li>a consistent heading structure;</li>
              <li>a title and a description unique to each page;</li>
              <li>
                a single canonical URL, and a correct sitemap and robots.txt
                file;
              </li>
              <li>structured data describing your business;</li>
              <li>optimised images and fast rendering.</li>
            </ul>
            <p>
              No ranking is guaranteed, neither on Google nor in AI answers: no
              one controls those rankings. On a separate page, we explain{" "}
              <Link href={href(ROUTES.visibility)}>
                how a website becomes visible on Google and in AI answers
              </Link>
              . To keep going after delivery, {f.seoLabel} monitoring costs{" "}
              {f.seoPrice}: technical monitoring of the website, one optimised
              page or article per month and a monthly report.
            </p>
          </>
        ),
      },
      {
        id: "options",
        title: "What you can add next",
        body: (
          <>
            <p>The 5-page website is a base. Three additions are possible.</p>
            <ul>
              <li>
                <strong>A place to track requests.</strong> A website that
                receives requests needs a place to track them: that is the job
                of{" "}
                <Link href={href(ROUTES.services["crm-back-office"])}>
                  a CRM connected to the website
                </Link>
                , which brings together contacts, form requests, quotes and the
                calendar.
              </li>
              <li>
                <strong>Immersive 3D.</strong> It costs {f.price3d}: each 3D
                page has up to three 3D models and five animations between them.
              </li>
              <li>
                <strong>Maintenance.</strong> After delivery, any change is
                quoted separately, and so are extra pages. Optional maintenance
                starts at {f.maintenance}: one change per month and a website
                check.
              </li>
            </ul>
          </>
        ),
      },
    ],
    proof: {
      title: "What you hold on delivery",
      body: (
        <>
          <ul>
            <li>the website live, in production, on your domain name;</li>
            <li>the domain name, registered in your name;</li>
            <li>the hosting, on an account in your name;</li>
            <li>the code repository, handed over with its access;</li>
            <li>your logo, if it was designed with the website.</li>
          </ul>
          <p>
            You can develop the website further, change provider or host it
            elsewhere without starting from scratch.
          </p>
        </>
      ),
    },
    faq: [
      {
        question: "Who really owns the website?",
        answer:
          "You do. The domain name and the hosting are in your name, and the code repository is handed over to you with its access. You can develop the website further or change provider without starting from scratch.",
      },
      {
        question: "How long does it take to deliver the website?",
        answer: `The website is delivered in ${f.days}, and we work with you during those ${f.days}. With a built-in CRM, allow ${f.crmDays}.`,
      },
      {
        question: "Who buys and pays for the domain name?",
        answer:
          "We help you find it and we handle the purchase. You pay for it and it is registered in your name: you remain its holder, whoever your provider is.",
      },
      {
        question: "Is hosting an extra cost?",
        answer:
          "Hosting is in your name. The host's free plan is often enough; if not, you pay for it. We handle the launch, all the way to production.",
      },
      {
        question: "Can the website be changed after delivery?",
        answer: `After delivery, any change is quoted separately, and so are extra pages. Optional maintenance starts at ${f.maintenance} and includes one change per month: a text, an image, a price or opening hours on an existing page. It has no commitment and can be cancelled each month, unless you chose annual payment.`,
      },
      {
        question: "How is it different from a subscription website?",
        answer: `A subscription website is rented: you pay every month to keep it online, and ending the subscription generally means the website goes offline. Here, the website is paid for once, ${f.price}, with ${f.deposit} when you order and the balance on delivery, and it belongs to you. The subscriptions on offer, maintenance and ${f.seoLabel} monitoring, are optional.`,
      },
    ],
    closing: {
      title: "Let's talk about your website.",
      body: (
        <>
          <p>
            The website is priced {f.price}, with {f.deposit} when you order
            and the balance on delivery.
          </p>
          <p>
            Once the website is online, the next step is bringing people to it:
            that is what{" "}
            <Link href={href(ROUTES.services["reseaux-sociaux-publicite"])}>
              social media and advertising
            </Link>{" "}
            are for. The price of each option is in{" "}
            <Link href={href(ROUTES.pricing)}>our full price list</Link>.
          </p>
        </>
      ),
    },
  };
}
