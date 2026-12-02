# Rapport SEO mensuel — Sitekept — 2 décembre 2026

Deuxième cycle mensuel. Fenêtres : **A** du 02/11 au 29/11/2026 (28 jours finissant 3 jours avant le lancement), **B** du 05/10 au 01/11/2026, **C** du 03/11 au 30/11/2025. Données brutes : `seo-data/2026-12/` (non versionné).

Le volume reste très faible : 81 impressions et 3 clics dans Search Console, 57 sessions de production dans GA4. Aucune page n'atteint 30 impressions. Les conclusions sur les performances des pages sont donc des hypothèses, et aucune n'a été appliquée.

## Les mauvaises nouvelles d'abord

1. **Le travail du cycle de novembre n'est toujours pas en ligne.**
   - En production, `origin/main` est à `ab97a55`. Les commits `b4a99da` et `2cbaf25` (cycle 2026-11) n'existent que sur `dev`, en local.
   - Conséquences, vérifiées au `curl` le 02/12 :
     - `/blog/site-restaurant-menu-prix-allergenes` renvoie une **404** ;
     - `/tarifs` affiche toujours l'ancien title, « Prix d'un site internet en 2026 ».
   - La baseline `/tarifs` du cycle précédent n'a donc pas encore commencé.
   - Je n'ai demandé aucune indexation : aucune URL nouvelle n'est en ligne.
2. **Quatre pages sont toujours classées « en double », et un article est inconnu de Google.**
   - En double : `/site-internet-patisserie`, `/site-internet-avocat`, `/en/pricing` et `/en/templates`. Google ne les a pas recrawlées depuis le 24/11 (07:18-08:53).
   - Inconnu de Google : `/blog/comment-se-passe-la-livraison-d-un-site-web-chez-sitekept`. La page répond pourtant en 200 et figure dans le sitemap.
   - Source : `inspect_url`, le 02/12.
3. **GA4 compte toujours du trafic interne.** 27 sessions sur 83 (33 %) viennent de `localhost` (10) et des previews `*.vercel.app` (17). Les deux pays qui envoient le plus de sessions de production sont Israël (24) et les États-Unis (15). La France n'en envoie que 6.
4. **Aucun lead mesuré depuis que `generate_lead` est un événement clé (25/11).** Les 2 envois de la fenêtre A datent du 03/11. Ils ne comptent pas en `keyEvents`, car ils ont eu lieu avant le changement.
5. **L'article sur l'accessibilité a été refusé deux fois de suite.** Il n'est donc pas publié. Les motifs : une phrase inexacte sur le RGAA, puis des déductions présentées comme des certitudes. Le détail est dans le journal de vérification.

## Ce qui va mieux

- **Les articles signalés le mois dernier sont maintenant indexés.** `/blog/louer-ou-posseder-son-site-internet` et `/blog/recuperer-son-site-web-chez-un-prestataire` sont « Submitted and indexed » depuis le crawl du 01/12.
- **La version anglaise entre dans l'index.** Sur 11 URLs `/en` inspectées, 9 sont indexées : law-firm, blog, restaurant, dentist, seo-geo, rent-or-own, pastry-shop, get-your-website-back et plumber. Les 2 autres (`/en/pricing`, `/en/templates`) sont en double. Il n'y en avait qu'une (`/en`) au 25/11.
  - En fenêtre A, les pages `/en` totalisent 36 impressions (somme de la dimension page).
  - `/en/seo-geo` a reçu le premier clic venu d'une page anglaise.
- **Les premiers clics sont arrivés à partir du 24/11.** Ce jour-là, Search Console a compté 20 impressions et 2 clics. Sur A, cela fait 3 clics, contre 0 en B.

## Ce sur quoi j'ai besoin de toi

1. **Mise en ligne de `dev`.**
   - Bloqué : deux cycles de travail attendent (restaurant, `/tarifs`, dentiste, maillage, `llms.txt`).
   - En attendant : tout est commité sur `dev` (`719d1a3` pour ce cycle). Le build passe : `pnpm build`, `lint`, `type-check` et `check:routes`.
   - Recommandation : pousse `dev`, regarde la preview, puis fusionne sur `main`. Au cycle suivant, je demanderai l'indexation des 4 URLs d'articles en premier.
2. **Indexation des pages « en double ».**
   - Bloqué : le garde-fou n'autorise que les URLs nouvelles.
   - Recommandation : ajoute au SKILL.md une ligne qui m'autorise à soumettre les URLs déjà existantes, non indexées ou en double, avec un maximum de 10 par cycle. Sinon, soumets-les toi-même dans la Search Console : `/site-internet-patisserie`, `/site-internet-avocat`, `/en/pricing`, `/en/templates` et `/blog/comment-se-passe-la-livraison-d-un-site-web-chez-sitekept`.
3. **Trafic interne dans GA4.** La proposition du mois dernier tient toujours : ne charger GA4 que si `hostname === "www.sitekept.com"`. C'est un petit changement de code. Je le fais au prochain cycle si tu le valides.
4. **Article accessibilité (v3 prête, non intégrée).** La v3 reprend mot pour mot les corrections du 2e vérificateur. Je propose de la soumettre à un vérificateur neuf au début du prochain cycle, comme pour l'article dentiste ce mois-ci.

## Les chiffres

### Search Console — `sc-domain:sitekept.com` (fait foi sur clics, impressions, position)

| | A (02/11→29/11/2026) | B (05/10→01/11/2026) | C (03/11→30/11/2025) |
|---|---|---|---|
| Clics | 3 | 0 | 2 |
| Impressions | 81 | 112 | 9 |
| CTR | 3,7 % | 0 % | 22 % |

Source : `search_analytics`, dimension date, somme des lignes. Avec la dimension page, la somme de A vaut 110, ce qui est normal pour une agrégation par page.

- **Pages en A** (clics / impressions / position) :
  - `/realization` : 0 / 18 / 7,2
  - `/` : 2 / 16 / 4,1
  - `/tarifs` : 0 / 13 / 28,0
  - `/en` : 0 / 12 / 4,0
  - `/templates` : 0 / 8 / 15,4
  - `/en/law-firm-website` : 0 / 5 / 7,0
  - `/en/dentist-website` : 0 / 4 / 65,5
  - `/en/seo-geo` : 1 / 3 / 2,0
- **Baisse de A par rapport à B (−31 impressions).** Elle vient de la page dentiste FR, passée de 32 à 2 impressions, et des requêtes « pâtisserie » sur `/realization`, passées de 29 à 0. La page dentiste a perdu ses deux requêtes principales : « site pour dentiste » est passée de 16 à 1 impression, « site web de dentiste » de 16 à 0. Le contenu de cette page n'a pas changé (aucune modification en ligne). À ce volume, je ne peux pas dire si c'est saisonnier ou un recul de position.
- **GSC/GA4 :** 3 clics GSC pour 10 sessions organiques GA4, dont 1 Bing. À ce volume, l'écart n'a pas de sens : aucune donnée n'est écartée.

### GA4 — propriété 497409333, filtre `hostName = www.sitekept.com` (fait foi sur sessions et conversions)

| Production | A | B |
|---|---|---|
| Sessions | 57 | 13 |
| dont Direct | 44 (12 engagées) | 11 |
| dont Organic Search | 10 (7 engagées) : Google 9, Bing 1 | 2 |
| `generate_lead` | 2 (le 03/11, sur `/`) | 0 |
| Événements clés | 0 | 0 |

## Requêtes ajoutées et leçons appliquées

Source : `search_analytics`, comparaison A/B. Le tableau complet est dans `seo-data/2026-12/analyse.md`.

| Requête (A) | Page | Traitement | Texte exact ajouté |
|---|---|---|---|
| service page for dentists (3 imp., pos. 86, nouvelle) | `/en/dentist-website` + `/site-internet-dentiste` | Ajout FR et EN au point « Les soins expliqués » | FR : « Les soins qui demandent le plus d'explications, comme les implants ou l'orthodontie, méritent chacun leur propre page de service : le patient qui cherche ce soin a plus de chances d'arriver directement sur la page qui lui répond. » EN : « Treatments that need the most explaining, such as implants or orthodontics, each deserve their own service page, so a patient searching for that treatment is more likely to land directly on the page that answers them. » |
| pre deployment seo check (1 imp., pos. 13, nouvelle) | `/en/blog/pre-launch-seo-checklist` + FR | Phrase ajoutée à l'intro | FR : « Elle sert aussi avant chaque redéploiement important, car une refonte ou une migration peut réintroduire les mêmes erreurs. » EN : « It also works as a pre-deployment SEO check whenever you ship a major update, since a redesign or migration can reintroduce the same errors. » |
| site vitrine abonnement (5 imp., pos. 57, en hausse de 1 à 5) | `/tarifs` | Déjà traité : FAQ « Y a-t-il un abonnement à payer chaque mois ? » et title revu au cycle 2026-11 (pas encore en ligne) | — |
| site internet dentiste prise de rendez-vous ; quelle est la différence entre seo et geo? | `/site-internet-dentiste` ; `/seo-geo` | Déjà traitées mot pour mot (FAQ et sections) | — |
| prix création site vitrine **rennes** | `/tarifs` | Volet « Rennes » écarté : Sitekept n'est pas implanté à Rennes, l'ajouter tromperait le visiteur | — |
| kept cleaning company ; template équestres | — | Écartées : confusion de marque, hors cible | — |

**Leçons sur les pages.** Aucune page ne dépasse 30 impressions : rien n'est appliqué. Ces hypothèses sont reportées dans `seo-data/2026-12/analyse.md` et `seo-data/prochain-cycle.yml`.
- **H1.** La page d'accueil FR obtient des clics sur la marque (2 sur 16 impressions), alors que l'accueil EN n'en obtient aucun (0 sur 12, position 4,0). Le title ou la meta EN serait en cause.
- **H2.** Les pages métier EN récemment indexées sont en position 6 à 7,5, contre 24,5 pour la page dentiste FR.
- **H3.** Le passage de `/realization` de la position 84 à 7 vient d'un changement de requêtes, pas d'un progrès de la page.

**À vérifier :** 28 jours pleins après la mise en ligne sur `main`. Les baselines sont dans `seo-data/2026-12/baselines.yml`. Comme la page dentiste reçoit aussi le lien vers le nouvel article, l'effet de chaque changement ne pourra pas être isolé.

## Ce qui a été fait (commit `719d1a3` sur `dev`, non poussé)

| Destination | Changement |
|---|---|
| Nouvel article | « Site internet de dentiste : ce que vous avez le droit de publier, et ce qui reste interdit ». FR : `/blog/site-internet-dentiste-ce-que-l-on-peut-publier`. EN : `/en/blog/dentist-website-what-you-can-publish`. 5 sources externes : recommandations de l'Ordre du 19/06/2026, code de déontologie, Lettres de l'Ordre n° 188 et 190, communiqué CURIA 45/17. |
| `src/views/metier.tsx` | Ligne « Pour aller plus loin » / « Further reading » sous « Voir aussi », vers l'article du métier. Elle n'est rendue que si l'article existe. Pages concernées : restaurant (vers l'article restaurant) et dentiste (vers l'article dentiste). |
| `src/content/metier-pages(-en).ts` | Ajout sur les pages de service dentiste (voir le tableau plus haut). |
| `src/content/site-content.ts` | Intro de la checklist SEO (voir le tableau plus haut). |
| `public/llms.txt` | Créé : description de l'offre (promesses admises uniquement), pages principales et guides, en FR et en EN. |

**Quota de sources :** 1 article publié ce mois-ci, qui cite 5 sources externes. Le quota est atteint (1 sur 1). L'article accessibilité n'est pas publié, il ne compte donc pas.

**Contrôles :**
- `pnpm type-check`, `pnpm lint`, `pnpm check:routes` et `pnpm build` passent.
- Dans le HTML généré, j'ai vérifié :
  - les titles FR et EN de l'article dentiste, sa canonique et son `citation` JSON-LD ;
  - la ligne « Pour aller plus loin » sur `/site-internet-dentiste`, `/site-internet-restaurant` et `/en/dentist-website` ;
  - la présence de l'article dans le sitemap.

## Pourquoi ces sujets

- **Dentiste.** C'est le seul groupe de requêtes métier qui a eu du volume depuis mai : 27 impressions pour « site pour dentiste » et 19 pour « site web de dentiste », en position 39 environ. La v3 était prête depuis novembre. Un 3e vérificateur neuf l'a jugée **CONFORME** (les 5 sources relues en entier). J'ai appliqué 4 de ses 6 suggestions de style : antécédent du pronom, « your departmental council », « information sur les honoraires… l'impose », et le retrait de « vite / quickly ».
- **Accessibilité.** L'Acte européen sur l'accessibilité s'applique depuis le 28/06/2025 aux sites marchands. Il exempte les microentreprises de services. C'est une vraie question pour les restaurants et commerces qui vendent en ligne. C'est un choix de couverture, pas une réponse à un volume mesuré.

## Journal de vérification

| Étape | Producteur | Vérificateur | Verdict |
|---|---|---|---|
| Article dentiste v3 | (cycle 2026-11) | vérificateur 3, neuf | **CONFORME**. 0 KO, 6 suggestions de style. |
| Pages, maillage, `llms.txt` | orchestrateur | vérificateur 1 | NON CONFORME. Espace insécable manquante avant « : » (FR dentiste, `llms.txt`), section EN de `llms.txt` incomplète. |
| | orchestrateur (corrections) | vérificateur 2, neuf | **CONFORME**. |
| Article accessibilité | rédacteur neuf | vérificateur 1 | NON CONFORME. Phrase RGAA inexacte (EN 301 549 V2.1.2 ; WCAG seulement au choix des entreprises au-delà de 250 M€), site vitrine affirmé hors champ, source « 28 juin 2025 » non utilisée. |
| | correcteur neuf | vérificateur 2, neuf | NON CONFORME. « La même liste de services » prêtée à la fiche DGCCRF (les livres numériques relèvent de l'Arcom), « entre clairement dans le champ » présenté comme une certitude → **étape arrêtée**. v3 dans `seo-data/2026-12/articles/accessibilite-v3.json`. |

Sources de l'article accessibilité (lues par le rédacteur et les deux vérificateurs) :
- EUR-Lex, directive 2019/882 ;
- handicap.gouv.fr : fiche opérateurs DGCCRF, fiche livres numériques, page du 28/06/2025 ;
- accessibilite.numerique.gouv.fr ;
- ETSI EN 301 549 V3.2.1 ;
- W3C WCAG 2.1.

Légifrance et economie.gouv.fr bloquent toujours les agents.

Adaptation de la méthode : l'orchestrateur a fait lui-même la collecte GSC/GA4 et l'intégration (MCP en lecture, faible volume). La rédaction et la vérification ont suivi le schéma producteur / vérificateur neufs. Chrome n'a pas servi : il n'y avait ni URL nouvelle en ligne à soumettre, ni réglage GA4 à faire.

## Actions proposées pour le prochain cycle

1. Vérifier en tout premier lieu ce qui est en ligne sur `main`. Ensuite, demander l'indexation des articles restaurant et dentiste (FR et EN) dès qu'ils répondent 200.
2. Faire vérifier la v3 de l'article accessibilité par un vérificateur neuf, puis l'intégrer si elle est conforme.
3. Si tu le valides, ne charger GA4 qu'en production.
4. Si les pages pâtisserie et avocat restent « en double » au 25/12, les différencier davantage de boulangerie et des autres pages proches.
5. Re-tester H1 (title et meta de l'accueil EN) avec 28 jours de données pleines.
6. Hors SEO, à signaler : les textes existants de `metier-pages.ts` et `site-content.ts` n'ont aucune espace insécable avant « : » (le vérificateur en a compté environ 250). Un nettoyage typographique à part serait utile.

## Modification du SKILL.md de la tâche

J'ai ajouté une leçon de procédé : **en début de cycle, contrôler ce qui est réellement en production** (`git log origin/main` et `curl` des URLs du cycle précédent) avant de lire les baselines. Sinon, on mesure des changements qui ne sont pas en ligne.
