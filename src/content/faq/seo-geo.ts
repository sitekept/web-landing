import { ROUTES } from "@/config/site";
import { article, conditions, link } from "./build";
import type { FaqThemeDefinition } from "./types";

/**
 * Thème « SEO et GEO » : questions pédagogiques et contenu de l'abonnement.
 * Aucune promesse de position ni de résultat, comme dans les Conditions de
 * vente. La création d'une fiche Google Business n'est pas une offre : on dit
 * seulement que le site et la fiche se renforcent.
 */

const SITE = ROUTES.services["site-internet"];

export const seoTheme: FaqThemeDefinition = {
  id: "seo-geo",
  title: { fr: "SEO et GEO", en: "SEO and GEO" },
  items: [
    {
      id: "difference",
      fr: () => ({
        q: "Quelle est la différence entre le SEO et le GEO ?",
        a: [
          [
            "Le SEO consiste à apparaître dans une liste de résultats, sur Google par exemple. Le GEO consiste à être cité dans une réponse rédigée par une IA. Les deux reposent sur les mêmes fondations : un site que les robots peuvent explorer, rapide et clairement structuré. L'article ",
            link(
              "qu'est-ce que le SEO et le GEO ?",
              article("qu-est-ce-que-le-seo-et-le-geo")
            ),
            " reprend les deux notions pas à pas.",
          ],
        ],
      }),
      en: () => ({
        q: "What is the difference between SEO and GEO?",
        a: [
          [
            "SEO is about appearing in a list of results, on Google for example. GEO is about being cited in an answer written by an AI. Both rest on the same foundations: a website that crawlers can explore, fast and clearly structured. The article ",
            link(
              "what are SEO and GEO?",
              article("qu-est-ce-que-le-seo-et-le-geo")
            ),
            " goes through both notions step by step.",
          ],
        ],
      }),
    },
    {
      id: "apport",
      fr: () => ({
        q: "Qu'apporte le référencement à une activité ?",
        a: [
          [
            "Il met votre site devant des personnes qui cherchent déjà ce que vous proposez. Un site bien construit mais jamais trouvé ne joue pas son rôle : ",
            link(
              "un site sans référencement peut s'avérer inutile",
              article("site-sans-referencement-peut-devenir-inutile")
            ),
            ". Le référencement apporte aussi de la crédibilité et une présence qui continue dans le temps : c'est l'objet de l'article sur ",
            link(
              "ce que le référencement naturel apporte réellement",
              article("pourquoi-optimisation-referencement-naturel-importante")
            ),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "What does search visibility bring to a business?",
        a: [
          [
            "It puts your website in front of people who are already looking for what you offer. A well-built website that is never found does not do its job: ",
            link(
              "a website with no SEO can prove useless",
              article("site-sans-referencement-peut-devenir-inutile")
            ),
            ". Search visibility also brings credibility and a presence that lasts over time: that is the subject of the article on ",
            link(
              "what SEO really delivers",
              article("pourquoi-optimisation-referencement-naturel-importante")
            ),
            ".",
          ],
        ],
      }),
    },
    {
      id: "site-pense",
      fr: () => ({
        q: "Le site est-il vraiment pensé pour la visibilité SEO et GEO ?",
        a: [
          [
            "Oui. On structure les pages pour charger vite, être claires pour Google et rester faciles à citer dans les interfaces IA. Chaque site est livré avec ces fondations : une structure de titres cohérente, un titre et une description propres à chaque page, un sitemap et un fichier robots.txt corrects, des données structurées et des images optimisées. L'article ",
            link(
              "ce qu'un site optimisé SEO et GEO doit faire",
              article("site-optimise-seo-geo")
            ),
            " va plus loin.",
          ],
        ],
      }),
      en: () => ({
        q: "Is the website really designed for SEO and GEO visibility?",
        a: [
          [
            "Yes. We structure pages to load fast, be clear to Google and stay easy to cite in AI interfaces. Every website is delivered with these foundations: a consistent heading structure, a title and description specific to each page, a correct sitemap and robots.txt file, structured data and optimised images. The article ",
            link(
              "what an SEO- and GEO-optimized website needs to do",
              article("site-optimise-seo-geo")
            ),
            " goes further.",
          ],
        ],
      }),
    },
    {
      id: "suivi",
      fr: (f) => ({
        q: `Que comprend le suivi ${f.seoLabel} ?`,
        a: [
          [
            `Le suivi ${f.seoLabel} coûte ${f.seo}. Il comprend le suivi technique du site, une page ou un article optimisé par mois et un rapport mensuel. Il n'y a pas de durée minimum. Le périmètre exact est dans les `,
            link(`conditions du suivi ${f.seoLabel}`, conditions("seo-geo")),
            ".",
          ],
        ],
      }),
      en: (f) => ({
        q: `What does the ${f.seoLabel} follow-up include?`,
        a: [
          [
            `The ${f.seoLabel} follow-up costs ${f.seo}. It covers technical monitoring of the website, one optimised page or article per month and a monthly report. There is no minimum term. The exact scope is in the `,
            link(`terms for ${f.seoLabel} follow-up`, conditions("seo-geo")),
            ".",
          ],
        ],
      }),
    },
    {
      id: "garantie",
      fr: () => ({
        q: "Sitekept garantit-il une position sur Google ou dans les réponses des IA ?",
        a: [
          [
            "Non. Aucune position n'est garantie, ni sur Google ni dans les réponses des IA : personne ne contrôle ces classements. On s'engage sur le travail fourni. Les résultats se voient en général après quelques mois. Pour comprendre ce qui joue, lisez ",
            link(
              "comment un site devient visible sur Google et dans les réponses des IA",
              ROUTES.visibility
            ),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "Does Sitekept guarantee a ranking on Google or in AI answers?",
        a: [
          [
            "No. No ranking is guaranteed, neither on Google nor in AI answers: nobody controls these rankings. We commit to the work. Results usually show after a few months. To understand what is at play, read ",
            link(
              "how a website becomes visible on Google and in AI answers",
              ROUTES.visibility
            ),
            ".",
          ],
        ],
      }),
    },
    {
      id: "fiche-google",
      fr: () => ({
        q: "Le site remplace-t-il une fiche Google Business ?",
        a: [
          [
            "Non : les deux se renforcent. La fiche, celle qui s'affiche dans la recherche et sur Google Maps, renvoie vers le site ; le site reprend, avec plus de détail, ce que la fiche annonce : vos services, vos horaires, vos coordonnées. Les mêmes informations aux deux endroits donnent une image cohérente de votre activité, à un moteur de recherche comme à une IA. C'est expliqué dans la partie ",
            link(
              "le site et la fiche Google se renforcent",
              `${SITE}#fiche-google`
            ),
            ".",
          ],
        ],
      }),
      en: () => ({
        q: "Does the website replace a Google Business Profile?",
        a: [
          [
            "No: the two reinforce each other. The listing, the one shown in search results and on Google Maps, points to the website; the website repeats, in more detail, what the listing says: your services, your opening hours, your contact details. The same information in both places gives a consistent picture of your business, to a search engine and to an AI alike. It is explained in the section ",
            link(
              "your website and your Google listing work together",
              `${SITE}#fiche-google`
            ),
            ".",
          ],
        ],
      }),
    },
  ],
};
