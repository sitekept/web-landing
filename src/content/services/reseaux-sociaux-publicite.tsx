import Link from "next/link";
import { CampaignExample } from "@/components/site/services/reseaux/campaign-example";
import { ROUTES } from "@/config/site";
import {
  ADS_BUDGET_RATE,
  ANNUAL_DISCOUNT,
  SOCIAL_AUTOMATION_FREE_MAINTENANCE_MONTHS,
  SOCIAL_AUTOMATION_SETUP_BUSINESS_DAYS,
  formatOfferPrice,
  formatPercent,
} from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { businessDays } from "./format";
import type { ServiceContent } from "./types";

/**
 * Page service « Réseaux sociaux et publicité » : deux façons de publier
 * (automatisation ou contenus créés par l'agence), les packs, les pubs
 * payantes et un exemple de campagne fictif (`proof`).
 *
 * Tous les prix et délais viennent de `pricing.ts`. Les ancres de section sont
 * les mêmes en français et en anglais.
 */
export function getContent(locale: SiteLocale): ServiceContent {
  const href = linkLocalizer(locale);
  const days = businessDays(SOCIAL_AUTOMATION_SETUP_BUSINESS_DAYS, locale);
  const freeMonths = SOCIAL_AUTOMATION_FREE_MAINTENANCE_MONTHS;
  const automation = formatOfferPrice("reseaux-automatisation", locale);
  const essential = formatOfferPrice("contenus-essentiel", locale);
  const pro = formatOfferPrice("contenus-pro", locale);
  const premium = formatOfferPrice("contenus-premium", locale);
  const ads = formatOfferPrice("pubs", locale);
  const adsRate = formatPercent(ADS_BUDGET_RATE, locale);
  const annualDiscount = formatPercent(ANNUAL_DISCOUNT, locale);

  const siteHref = href(ROUTES.services["site-internet"]);
  const aiHref = href(ROUTES.services["ia-automatisation"]);
  const adsTermsHref = href(`${ROUTES.conditions}#pubs`);
  const pricingHref = href(`${ROUTES.pricing}#reseaux`);

  if (locale === "en") {
    return {
      metaTitle: "Social media and advertising for businesses | Sitekept",
      metaDescription:
        "Posts created or automated, always approved by you, and management of your Meta, Google, TikTok and LinkedIn ads. Accounts in your name, no commitment.",
      h1: "Social media and advertising",
      lead: (
        <>
          <p>
            Your customers spend time on social media: we help you be seen
            there, with regular posts and closely managed ads.
          </p>
          <p>
            Nothing goes out without your approval, and your pages and ad
            accounts stay in your name.
          </p>
        </>
      ),
      sections: [
        {
          id: "pourquoi",
          title: "Your customers are already on social media",
          body: (
            <>
              <p>
                Everybody scrolls: on the bus, in a waiting room, on the sofa in
                the evening. A business that is not on social media is not seen
                where its customers spend their time.
              </p>
              <p>
                Being there does not mean posting every day. It means showing
                your work regularly: a finished job for a tradesperson, the dish
                of the day for a restaurant, a haircut for a salon. A page that
                is kept up to date says you are open, active and easy to reach.
              </p>
            </>
          ),
        },
        {
          id: "deux-facons",
          title: "You create, or we create for you",
          body: (
            <>
              <p>
                There are two ways to run your pages. The choice comes down to
                one question: who creates the content?
              </p>
              <ul>
                <li>
                  <strong>You create, we automate.</strong> We create your
                  Facebook, Instagram and TikTok pages, then set up a publishing
                  interface for you: AI with human approval. The AI prepares,
                  and you approve every piece of content and every publication.
                  It is paid once, set up in {days}, with {freeMonths} months of
                  maintenance included free of charge.
                </li>
                <li>
                  <strong>We create, you approve.</strong> The agency prepares
                  your posts for all your networks, month by month, and creating
                  the pages is free.
                </li>
              </ul>
              <p>
                Either way, nothing goes out without your agreement. The first
                option follows the same principle as the other{" "}
                <Link href={aiHref}>AI tools we set up</Link>: the machine
                prepares, a person decides.
              </p>
            </>
          ),
        },
        {
          id: "packs",
          title: "Three monthly content packs",
          body: (
            <>
              <p>When the agency creates your content, you choose a pace.</p>
              <ul>
                <li>
                  <strong>Essential ({essential})</strong>: 10 posts a month,
                  that is 1 every 3 days, each post also shared as a story.
                </li>
                <li>
                  <strong>Pro ({pro})</strong>: 15 posts a month, stories and a
                  monthly report.
                </li>
                <li>
                  <strong>Premium ({premium})</strong>: 20 posts a month,
                  stories, replies to comments, a monthly report and priority
                  handling.
                </li>
              </ul>
              <p>
                A post is a visual and its copy, which you approve before
                publication. The packs come with no commitment. Posts not used
                during the month are lost, and the ad budget is never included.
              </p>
            </>
          ),
        },
        {
          id: "pubs",
          title: "Paid ads, managed for you",
          body: (
            <>
              <p>
                A post mostly speaks to the people who already follow you. A
                paid ad shows your offer to people you choose: an area, an age
                range, an interest. We manage your campaigns on Meta (Facebook
                and Instagram), Google, TikTok and LinkedIn, as well as your SMS
                and email campaigns.
              </p>
              <ul>
                <li>
                  Management is billed monthly: {ads}, or {adsRate} of the ad
                  budget if that amount is higher.
                </li>
                <li>
                  The ad budget is not included: you pay it directly to the
                  platforms.
                </li>
                <li>The ad accounts stay in your name.</li>
                <li>The visuals for the ads are included.</li>
              </ul>
              <p>
                We don&apos;t guarantee results: we commit to the management, which means
                preparing the ads, following them and adjusting them. It is all
                written down in the{" "}
                <Link href={adsTermsHref}>terms for paid ads management</Link>.
              </p>
            </>
          ),
        },
        {
          id: "destination",
          title: "Where to send the people who click",
          body: (
            <>
              <p>
                A post or an ad makes people want to know more. You then need
                somewhere to send them: a page that says what you do, where you
                work and how to reach you.
              </p>
              <p>
                A profile on a network follows the platform&apos;s rules, which
                can change. <Link href={siteHref}>A website in your name</Link>{" "}
                belongs to you, and it is the one that welcomes the visitors
                coming from social media and ads. If you do not have one yet, we
                can start there.
              </p>
            </>
          ),
        },
      ],
      proof: {
        title: "Fictional example: a campaign for a hair salon",
        body: (
          <>
            <p>
              To show how we work, here is how an imaginary campaign unfolds.
              The budgets are made up, and no result appears in it, because we
              do not promise any.
            </p>
            <CampaignExample locale={locale} />
          </>
        ),
      },
      faq: [
        {
          question: "Why be on social media, and what does it bring?",
          answer:
            "Your customers spend time there: a business that is absent is not seen. A page kept up to date shows your work, reminds people that you exist and gives them a simple way to write to you. We promise neither followers nor sales: we commit to a posting pace and to the work delivered.",
        },
        {
          question: "Who approves what gets published?",
          answer:
            "You do. With automation, it is AI with human approval: you approve every piece of content and every publication. With the packs, each post (a visual and its copy) is submitted to you before publication.",
        },
        {
          question: "Who pays the ad budget?",
          answer: `You do, directly to the platforms. The ad budget is never included in our prices. Management is billed separately: ${ads}, or ${adsRate} of the ad budget if that amount is higher.`,
        },
        {
          question: "Who owns the pages and the ad accounts?",
          answer:
            "You do. We create the pages for your business, and the ad accounts stay in your name. If we stop working together, you keep them.",
        },
        {
          question: "What happens to posts that are not used?",
          answer:
            "They are lost. A pack covers a number of posts for the month, and posts not used during that month are not carried over to the next one.",
        },
        {
          question: "Is there a commitment?",
          answer: `No. The content packs and paid ads management are billed monthly, with no commitment, and automation is paid once. The packs can also be paid for the year in one go, with ${annualDiscount} off; annual payment does not apply to paid ads management.`,
        },
      ],
      closing: {
        title: "Let's talk about your social media and your ads.",
        body: (
          <>
            <p>
              Social media automation costs {automation}. The content
              packs are {essential}, {pro} and {premium}, with no commitment,
              and paid ads management is {ads}.
            </p>
            <p>
              Each plan and each pack is detailed in{" "}
              <Link href={pricingHref}>social media and ads pricing</Link>.
            </p>
          </>
        ),
      },
    };
  }

  return {
    metaTitle: "Réseaux sociaux et publicité pour entreprises | Sitekept",
    metaDescription:
      "Publications créées ou automatisées, validées par vous, et gestion de vos pubs Meta, Google, TikTok et LinkedIn. Comptes à votre nom, sans engagement.",
    h1: "Réseaux sociaux et publicité",
    lead: (
      <>
        <p>
          Vos clients passent du temps sur les réseaux : on vous aide à y être
          vu, avec des publications régulières et des publicités suivies de
          près.
        </p>
        <p>
          Rien ne part sans votre validation, et vos pages comme vos comptes pub
          restent à votre nom.
        </p>
      </>
    ),
    sections: [
      {
        id: "pourquoi",
        title: "Vos clients sont déjà sur les réseaux",
        body: (
          <>
            <p>
              Tout le monde scrolle : dans le bus, dans une salle d&apos;attente,
              le soir sur le canapé. Une entreprise qui n&apos;est pas sur les
              réseaux n&apos;est pas vue là où ses clients passent du temps.
            </p>
            <p>
              Y être ne veut pas dire publier tous les jours. Il s&apos;agit de
              montrer votre travail avec régularité : un chantier terminé pour
              un artisan, le plat du jour pour un restaurant, une coupe pour un
              salon de coiffure. Une page tenue à jour dit que vous êtes ouvert,
              actif et joignable.
            </p>
          </>
        ),
      },
      {
        id: "deux-facons",
        title: "Vous créez, ou on crée pour vous",
        body: (
          <>
            <p>
              Il y a deux manières de tenir vos pages. Le choix tient à une
              seule question : qui crée les contenus ?
            </p>
            <ul>
              <li>
                <strong>Vous créez, on automatise.</strong> On crée vos pages
                Facebook, Instagram et TikTok, puis on vous installe une
                interface de publication : IA avec validation humaine.
                L&apos;IA prépare, et vous validez chaque contenu et chaque
                publication. C&apos;est payé une fois, mis en place en {days},
                avec {freeMonths} mois de maintenance offerts.
              </li>
              <li>
                <strong>On crée, vous validez.</strong> L&apos;agence prépare
                vos posts pour tous vos réseaux, au mois, et la création des
                pages est offerte.
              </li>
            </ul>
            <p>
              Dans les deux cas, rien ne part sans votre accord. La première
              formule suit le même principe que les autres{" "}
              <Link href={aiHref}>outils d&apos;IA qu&apos;on installe</Link> :
              la machine prépare, une personne décide.
            </p>
          </>
        ),
      },
      {
        id: "packs",
        title: "Trois packs de contenus au mois",
        body: (
          <>
            <p>
              Quand l&apos;agence crée vos contenus, vous choisissez un rythme.
            </p>
            <ul>
              <li>
                <strong>Essentiel ({essential})</strong> : 10 posts par mois,
                soit 1 tous les 3 jours, chaque post étant repris en story.
              </li>
              <li>
                <strong>Pro ({pro})</strong> : 15 posts par mois, des stories et
                un rapport mensuel.
              </li>
              <li>
                <strong>Premium ({premium})</strong> : 20 posts par mois, des
                stories, les réponses aux commentaires, un rapport mensuel et un
                traitement prioritaire.
              </li>
            </ul>
            <p>
              Un post, c&apos;est un visuel et son texte, que vous validez avant
              publication. Les packs sont sans engagement. Les posts non
              utilisés dans le mois sont perdus, et le budget pub n&apos;est
              jamais compris.
            </p>
          </>
        ),
      },
      {
        id: "pubs",
        title: "Les pubs payantes, gérées pour vous",
        body: (
          <>
            <p>
              Une publication parle surtout à ceux qui vous suivent déjà. Une
              publicité payante montre votre offre à des personnes que vous
              choisissez : une zone, une tranche d&apos;âge, un centre
              d&apos;intérêt. On gère vos campagnes sur Meta (Facebook et
              Instagram), Google, TikTok et LinkedIn, ainsi que vos campagnes
              par SMS et par mail.
            </p>
            <ul>
              <li>
                La gestion est facturée au mois : {ads}, ou {adsRate} du budget
                pub si ce montant est plus élevé.
              </li>
              <li>
                Le budget pub n&apos;est pas compris : vous le payez directement
                aux plateformes.
              </li>
              <li>Les comptes pub restent à votre nom.</li>
              <li>Les visuels des pubs sont compris.</li>
            </ul>
            <p>
              On ne garantit aucun résultat : on s&apos;engage sur la gestion,
              c&apos;est-à-dire préparer les annonces, les suivre et les
              ajuster. Tout est écrit dans les{" "}
              <Link href={adsTermsHref}>
                conditions de la gestion des pubs
              </Link>
              .
            </p>
          </>
        ),
      },
      {
        id: "destination",
        title: "Où envoyer ceux qui cliquent",
        body: (
          <>
            <p>
              Une publication ou une pub donne envie d&apos;en savoir plus. Il
              faut alors envoyer la personne quelque part : une page qui dit ce
              que vous faites, où vous travaillez et comment vous joindre.
            </p>
            <p>
              Un profil sur un réseau suit les règles de la plateforme, qui
              peuvent changer. <Link href={siteHref}>Un site à votre nom</Link>{" "}
              vous appartient, et c&apos;est lui qui reçoit les visiteurs venus
              des réseaux et des pubs. Si vous n&apos;en avez pas encore, on
              peut commencer par là.
            </p>
          </>
        ),
      },
    ],
    proof: {
      title: "Exemple fictif : la campagne d'un salon de coiffure",
      body: (
        <>
          <p>
            Pour montrer comment on travaille, voici le déroulé d&apos;une
            campagne imaginaire. Les budgets sont inventés, et aucun résultat
            n&apos;y figure, puisqu&apos;on n&apos;en promet pas.
          </p>
          <CampaignExample locale={locale} />
        </>
      ),
    },
    faq: [
      {
        question: "Pourquoi être sur les réseaux, et qu'est-ce que ça apporte ?",
        answer:
          "Vos clients y passent du temps : une entreprise absente n'y est pas vue. Une page tenue à jour montre votre travail, rappelle que vous existez et donne un moyen simple de vous écrire. On ne promet ni abonnés ni ventes : on s'engage sur un rythme de publication et sur le travail fourni.",
      },
      {
        question: "Qui valide ce qui est publié ?",
        answer:
          "Vous. Avec l'automatisation, c'est une IA avec validation humaine : vous validez chaque contenu et chaque publication. Avec les packs, chaque post (un visuel et son texte) vous est soumis avant publication.",
      },
      {
        question: "Qui paie le budget publicitaire ?",
        answer: `Vous, directement aux plateformes. Le budget pub n'est jamais compris dans les prix de l'agence. La gestion est facturée à part : ${ads}, ou ${adsRate} du budget pub si ce montant est plus élevé.`,
      },
      {
        question: "À qui appartiennent les pages et les comptes pub ?",
        answer:
          "À vous. On crée les pages pour votre entreprise, et les comptes pub restent à votre nom. Si la collaboration s'arrête, vous les gardez.",
      },
      {
        question: "Que deviennent les posts non utilisés ?",
        answer:
          "Ils sont perdus. Un pack correspond à un nombre de posts pour le mois, et les posts non utilisés dans ce mois ne sont pas reportés sur le suivant.",
      },
      {
        question: "Y a-t-il un engagement ?",
        answer: `Non. Les packs de contenus et la gestion des pubs sont facturés au mois, sans engagement, et l'automatisation est payée une fois. Les packs peuvent aussi être payés en une fois pour l'année, avec ${annualDiscount} de remise ; le paiement annuel ne s'applique pas à la gestion des pubs.`,
      },
    ],
    closing: {
      title: "Parlons de vos réseaux et de vos pubs.",
      body: (
        <>
          <p>
            L&apos;automatisation des réseaux coûte {automation}. Les packs de contenus sont à {essential}, {pro} et {premium},
            sans engagement, et la gestion des pubs à {ads}.
          </p>
          <p>
            Chaque formule et chaque pack sont détaillés dans{" "}
            <Link href={pricingHref}>les tarifs des réseaux et des pubs</Link>.
          </p>
        </>
      ),
    },
  };
}
