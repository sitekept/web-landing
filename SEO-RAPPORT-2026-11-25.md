# Rapport SEO mensuel — Sitekept — 25 novembre 2026

Premier cycle mensuel de sitekept.com. Fenêtres : **A** du 26/10 au 22/11/2026 (28 jours finissant 3 jours avant le lancement), **B** du 28/09 au 25/10/2026, **C** du 27/10 au 23/11/2025. Données brutes : `seo-data/2026-11/` (non versionné).

Le volume est très faible : 55 impressions et 41 sessions de production sur 28 jours. Aucune conclusion statistique n'est tirée de ces chiffres : ils servent à repérer des problèmes d'indexation et des requêtes, pas à mesurer des tendances.

## Les mauvaises nouvelles d'abord

1. **Trois pages importantes ne sont pas dans l'index Google.** Source : inspection d'URL (MCP `gsc-mcp`) et Search Console via Chrome, le 25/11.
   - `/blog/louer-ou-posseder-son-site-internet` : « Page en double sans URL canonique sélectionnée par l'utilisateur ». Au seul crawl (14/08/2026), Google n'a vu **aucune** canonique et a rattaché l'article à `/realization`. La page actuelle est correcte (canonique, title et meta propres) : le crawl est périmé.
   - `/blog/recuperer-son-site-web-chez-un-prestataire` : « Détectée, actuellement non indexée », jamais explorée. C'est pourtant l'article qui répond aux requêtes « récupérer site internet » (3 impressions en position 80-89 depuis mai).
   - `/blog/comment-se-passe-la-livraison-d-un-site-web-chez-sitekept` : idem, jamais explorée.
2. **Deux pages métier sont aussi classées « en double »** : `/site-internet-patisserie` et `/site-internet-avocat` (crawl du 24/11 à 08:53, pendant la série de déploiements de la phase 7). Leur HTML actuel est sain : canonique, hreflang FR/EN/x-default et H1 distincts, vérifiés au `curl` avec un user-agent Googlebot. Conséquence visible : sur « création site pâtisserie » (29 impressions depuis mai), Google montre `/realization` en position 92-93 au lieu de la page pâtisserie.
3. **La version anglaise n'est quasiment pas indexée.** Elle est en ligne depuis le 19/11 (commit `e693e66`). `/en` est indexée, mais `/en/pricing` est classée « en double » (crawl du 24/11, aucune canonique vue à ce moment), et `/en/blog/…`, `/en/restaurant-website` sont « inconnues de Google ». Il n'y a aucune impression ni aucune session sur une URL `/en` en fenêtre A.
4. **GA4 mesure mal.**
   - 20 des 58 sessions de A (34 %) viennent des previews `*.vercel.app` (17) et de `localhost` (3).
   - Israël et les États-Unis pèsent 44 sessions sur 58, contre 4 pour la France, alors que 46 des 55 impressions GSC sont françaises : le trafic interne domine.
   - `generate_lead` (4 envois de formulaire en production les 28/10, 29/10 et 03/11) n'était pas un événement clé : GA4 affichait 0 conversion. **Corrigé ce cycle** (voir plus bas).
5. **Je n'ai pu demander aucune indexation.** La demande pour `/en/pricing` a reçu « Quota dépassé » : le quota quotidien du compte sitekept@gmail.com, partagé entre tous les sites gérés, était déjà épuisé. La demande pour l'article `louer-ou-posseder` a été bloquée par le garde-fou de la session, parce que la tâche n'autorise que les URLs **nouvelles**.
6. **L'article dentiste a été refusé deux fois de suite par les vérificateurs.** Conformément à la règle des cycles éprouvés, il n'est pas intégré (détails plus bas).

## Ce sur quoi j'ai besoin de toi

1. **Demandes d'indexation des pages existantes non indexées.**
   - Bloqué : les 3 articles et les 2 pages métier listés plus haut, plus les pages `/en` (le quota du jour est épuisé).
   - En attendant : rien n'a été soumis ; le sitemap est à jour (64 URLs, 0 erreur, lu par Google le 24/11).
   - Recommandation : autorise-moi, dans le SKILL.md de cette tâche, à demander l'indexation des URLs **jamais indexées ou classées en double** (pas seulement des nouvelles), dans la limite de 10 par cycle. Sinon, fais-le toi-même dans la Search Console, dans cet ordre : `/blog/louer-ou-posseder-son-site-internet`, `/blog/recuperer-son-site-web-chez-un-prestataire`, `/site-internet-patisserie`, `/site-internet-avocat`, `/en/pricing`, `/en/blog`, `/en/restaurant-website`.
2. **Article dentiste (v3 prête, non intégrée).**
   - Bloqué : deux refus consécutifs. Les motifs du second refus ne sont **que** de langue et de formulation : deux affirmations de fréquence non sourcées, un pronom sans antécédent, un accord, un extrait anglais maladroit. Tous les faits juridiques (R.4127-201, 215, 215-1, 217, 225, 240, recommandations de l'Ordre du 19/06/2026, arrêt CJUE C-339/15) ont été confirmés deux fois sur les sources.
   - En attendant : j'ai appliqué mot pour mot les corrections du second vérificateur dans `seo-data/2026-11/articles/dentiste-v3.json`. Le fichier est non intégré et non revérifié.
   - Recommandation : me laisser faire passer la v3 par un 3e vérificateur au début du prochain cycle (ou dans cette session si tu réponds), puis l'intégrer. Le sujet est le seul justifié par du volume : « site pour dentiste » 27 impressions et « site web de dentiste » 19, position ~39, depuis mai.
3. **Mise en ligne.**
   - Bloqué : rien n'est poussé ni déployé (règle de la tâche).
   - En attendant : le commit `b4a99da` est sur `dev`, en local seulement.
   - Recommandation : pousse `dev`, regarde la preview, puis fusionne sur `main`. Après la mise en ligne, demande l'indexation de `/blog/site-restaurant-menu-prix-allergenes` et `/en/blog/restaurant-website-menu-prices-allergens`.

## Les chiffres

### Search Console (fait foi sur clics, impressions, CTR, position) — `sc-domain:sitekept.com`

| | A (26/10→22/11/2026) | B (28/09→25/10/2026) | C (27/10→23/11/2025) |
|---|---|---|---|
| Clics | 0 | 1 | 0 |
| Impressions | 55 | 85 | 7 |
| CTR | 0 % | 1,2 % | 0 % |

Source : `search_analytics`, dimension date, somme des lignes. Avec la dimension page, la somme de A donne 59 impressions (agrégation par page, normal).

- **Pages en A :** `/tarifs` 18 impressions (position 39,1), `/realization` 10 (59,7), `/site-internet-dentiste` 10 (38,7), `/` 8 (4,3), `/blog/site-sans-referencement-peut-devenir-inutile` 3 (2,0).
- **Requêtes en A :** « site pour dentiste » 9 (38,3), « création site pâtisserie » 5 (92,6, sur `/realization`), « site vitrine abonnement » 4 (56, sur `/tarifs`), « prix création site vitrine rennes » 1 (53), « quelle est la différence entre seo et geo? » 1 (9).
- **Cumul depuis le 01/05/2026 :** « site pour dentiste » 27 impressions (39,7), « site web de dentiste » 19 (38,5), « création site pâtisserie » 29 (92,7), « template de site internet pour prestataires de service equestres » 11 (42,5). La marque (« kept site », « site keep », « kept.com ») est en position 3-9.
- **Pays en A :** France 46 impressions sur 55.

La baisse de A par rapport à B (−30 impressions) vient de `/realization` (29 → 10) et `/templates` (18 → 2) sur des requêtes hors cible. Elle n'a pas de signification commerciale.

### GA4 (fait foi sur sessions, engagement, conversions) — propriété 497409333

| Production seule (`www.sitekept.com`) | A | B |
|---|---|---|
| Sessions | 41 | 29 |
| dont Direct | 37 | 24 |
| dont Organic Search | 3 (Google 2, Bing 1) | 5 |
| dont Referral | 1 (gipkd.com, spam probable) | 0 |
| `generate_lead` | 4 | 0 |

Toutes origines confondues, A compte 58 sessions, dont 20 de preview ou de localhost. Le contrôle croisé GSC/GA4 (0 clic GSC contre 3 sessions organiques GA4, dont 1 Bing) donne un écart non significatif à ce volume : aucune donnée n'est écartée.

## Technique

- **Sitemap :** 64 URLs (32 FR + 32 EN), 0 erreur, 0 avertissement (`list_sitemaps`, lu le 24/11).
- **Canonique et hreflang :** corrects en production sur toutes les pages contrôlées (`curl`, y compris avec un user-agent Googlebot). Les classements « en double » viennent de crawls antérieurs : ce n'est pas un bug actuel.
- **Indexation (FR) :**
  - Indexées : 8 articles de blog, `/`, `/blog`, `/tarifs`, `/en`, et les pages restaurant, dentiste, boulangerie, plombier, fleuriste et coiffure.
  - Non indexées : les 3 articles et les 2 pages métier cités plus haut.
- **Démos :** `/fleuriste` (démo `noindex`) a encore eu 3 impressions en A. C'est un reste d'avant la phase 7, à surveiller.

## Ce qui a été fait (libellés exacts)

| Destination | Changement |
|---|---|
| GA4, Admin → Événements | `generate_lead` marqué comme **événement clé** (confirmation GA4 : « "generate_lead" a été activé en tant qu'événement clé »). Chrome, profil sitekept@gmail.com vérifié sur myaccount.google.com. |
| `src/views/pricing.tsx` (FR) | Title : « Prix d'un site vitrine sans abonnement en 2026 \| Sitekept » (était « Prix d'un site internet en 2026 \| Sitekept »). Meta : « Combien coûte un site vitrine ? Notre offre dès 500 € sans abonnement : ce qui est inclus, ce qui ne l'est pas, et les modalités de paiement. » |
| `src/views/pricing.tsx` (EN) | Title : « Website cost with no subscription in 2026 \| Sitekept ». Meta : « How much does a business website cost? Our offer from €500 with no subscription: what is included, what is not, and how payment works. » |
| Blog (`site-content.ts`, `blog-post.tsx`, `structured-data.tsx`) | Champs optionnels `sources` (bloc « Sources » en fin d'article, repris dans `citation` du JSON-LD BlogPosting) et `relatedLinks` (bloc « Pour aller plus loin », liens localisés). Les anciens articles sont inchangés. |
| Nouvel article | `/blog/site-restaurant-menu-prix-allergenes` — « Site de restaurant : menu, prix et allergènes, ce que la réglementation impose vraiment » ; EN `/en/blog/restaurant-website-menu-prices-allergens`. 4 sources externes : EUR-Lex (règlement 1169/2011), fac-similé du JO du décret 2015-447 (FAOLEX), Service Public Entreprendre F32192, Service-Public.fr F22387. Liens vers `/site-internet-restaurant`, `/blog/louer-ou-posseder-son-site-internet` et `/tarifs`. |
| `.gitignore` | `/seo-data/` |

**Quota de sources :** 1 article publié, qui cite 4 sources externes. Le quota est atteint (1 sur 1).

**Contrôles :** `pnpm type-check`, `pnpm lint`, `pnpm check:routes` et `pnpm build` (311 pages) passent. Rendu local vérifié sur les deux langues de l'article et sur `/tarifs` / `/en/pricing` : title, canonique, hreflang, bloc Sources, 4 `citation`, sitemap.

**Baseline posée** (`seo-data/2026-11/baselines.yml`) : `/tarifs` avant changement, 18 impressions, 0 clic, position 39,1. Retour arrière si, sur 28 jours après la mise en ligne, `/tarifs` tombe sous 9 impressions sans aucune requête contenant « vitrine ».

## Pourquoi ces sujets

- **Restaurant.** Les restaurants sont la cible prioritaire, et ni le blog (11 articles) ni la Search Console (0 impression sur une requête « restaurant ») n'en parlent. L'angle informationnel (obligations légales) ne cannibalise pas la page commerciale `/site-internet-restaurant`. Il s'agit d'un choix de couverture, pas d'une réponse à un volume mesuré : je le dis franchement.
- **Dentiste.** C'est le seul groupe de requêtes métier avec du volume (46 impressions depuis mai, position ~39). La page commerciale est déjà bien titrée : l'article vise l'intention informationnelle (« que peut-on publier »).
- **`/tarifs`.** C'est la page qui a le plus d'impressions en A (18), et elle apparaît sur « site vitrine abonnement » (position 56), exactement le positionnement « sans abonnement ».

## Journal de vérification

| Étape | Producteur | Vérificateur | Verdict |
|---|---|---|---|
| Article restaurant | rédacteur neuf | vérificateur 1 | NON CONFORME : promesse « vous modifiez vous-même le jour même », vente à emporter trop resserrée, affichage extérieur incomplet, recodification 2016 absente, « fait maison » non sourcé |
| | correcteur neuf | vérificateur 2 | **CONFORME**. J'ai ensuite retiré l'année « 2016 » (non sourcée) et appliqué 4 retouches de style suggérées. |
| Article dentiste | rédacteur neuf | vérificateur 1 | NON CONFORME : même promesse, « regional council » au lieu de departmental, fréquence non sourcée, nuances |
| | correcteur neuf | vérificateur 2 | NON CONFORME (langue uniquement) → **étape arrêtée**, v3 en attente |

Légifrance et economie.gouv.fr renvoient une erreur 403 aux agents. Les textes ont été lus dans des reproductions officielles : PDF de l'Ordre, JO via FAOLEX, Service-Public.

Adaptation de la méthode : la collecte GSC/GA4 et l'intégration ont été faites directement par l'orchestrateur (MCP en lecture, faible volume) ; la rédaction et la vérification ont suivi le schéma producteur/vérificateur neufs.

## Actions proposées pour le prochain cycle

1. Filtrer le trafic interne dans GA4. Deux options : un filtre de données « Trafic interne » sur ton IP, ou ne charger GA4 que si `hostname === "www.sitekept.com"` (exclut les previews Vercel et localhost). La seconde est un changement de code simple, que je peux faire au prochain cycle si tu valides.
2. Différencier davantage les pages métier proches (pâtisserie/boulangerie, avocat) si elles restent « en double » après recrawl.
3. Ajouter un lien de `/site-internet-restaurant` vers l'article restaurant, et de `/site-internet-dentiste` vers l'article dentiste une fois celui-ci publié.
4. Créer `public/llms.txt` (visibilité dans les moteurs IA ; absent aujourd'hui).
5. Rendre le verdict de la baseline `/tarifs` 28 jours pleins après sa mise en ligne effective sur `main`.

## Modification du SKILL.md de la tâche

J'ai ajouté une section « Leçons du cycle 2026-11 » à `~/.claude/scheduled-tasks/seo-mensuel-sitekept/SKILL.md`. Elle porte sur le procédé, pas sur l'état du mois :
- le quota d'indexation est partagé entre tous les sites du compte, donc les demandes passent en début de cycle ;
- les demandes sur des URLs non nouvelles sont refusées tant que tu ne l'as pas autorisé ;
- Légifrance et la DGCCRF bloquent les agents, d'où des sources de repli ;
- la règle « jamais de promesse d'édition par le client lui-même » ;
- l'emplacement du fichier de suivi.
