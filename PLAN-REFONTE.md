# Plan de la refonte Sitekept

Branche `refonte-v2`. La phase 1 (structure, contenus, design sans 3D) est construite. Ce document dit comment elle est faite, où la 3D se branche et ce qui vient ensuite.

## Arborescence des pages

| Page | Français | Anglais |
|---|---|---|
| Accueil | `/` | `/en` |
| Réalisations | `/realisations` | `/en/our-work` |
| Une réalisation | `/realisations/[slug]` | `/en/our-work/[slug]` |
| Offres | `/offres` | `/en/offers` |
| CRM sur mesure | `/offres/crm-sur-mesure` | `/en/offers/custom-crm` |
| L'IA dans vos outils | `/offres/integration-ia` | `/en/offers/ai-integration` |
| Campagnes publicitaires | `/offres/campagnes-publicitaires` | `/en/offers/ad-campaigns` |
| Site pour cabinet dentaire | `/offres/site-cabinet-dentaire` | `/en/offers/dental-practice-website` |
| Blog | `/blog` | `/en/blog` |
| Un article | `/blog/[slug]` | `/en/blog/[slug]` |
| Réserver un appel | `/reserver-un-appel` | `/en/book-a-call` |
| Mentions légales | `/mentions-legales` | `/en/legal-notice` |

Pages de l'ancien site gardées à la même adresse, avec le nouveau design : `/tarifs`, `/templates`, `/seo-geo`, `/privacy`, `/terms` et les 11 pages métier (`/site-internet-restaurant`, etc.). Elles sont reliées depuis `/offres` et le footer. Les démos de sites n'ont pas bougé.

## Où changer quoi

| Pour changer | Fichier |
|---|---|
| L'accroche du premier écran | `src/content/accueil.ts` |
| Les textes de l'accueil | `src/content/accueil.ts` |
| L'ordre des sections de l'accueil | `src/views/home.tsx` |
| Le minutage de l'histoire 3D et de ses textes | `src/components/scene/home/timeline.ts` |
| Les cadrages de la caméra 3D | `src/components/scene/home/camera.ts` |
| Une section de l'accueil | `src/sections/home/` (un fichier par section) |
| Une réalisation | `content/realisations/<slug>.json` |
| Une offre | `content/offres/<nom>.json` |
| Un article | `content/blog/fr/<slug>.mdx` et `content/blog/en/<slug>.mdx` |
| Les couleurs, les tailles, les arrondis | `src/styles/site-tokens.css` |
| Les animations et les boutons | `src/styles/site.css` |
| L'email, le téléphone, l'agenda, les adresses | `src/config/site.ts` |
| Les prix du site et du suivi | `src/views/pricing.tsx` et `content/offres/cabinet-dentaire.json` en premier. Le montant est aussi cité dans `src/views/metier.tsx`, `src/content/metier-pages*.ts`, `messages/` et trois articles |
| Une redirection | `src/lib/redirects.ts` |
| Le menu, le footer | `src/components/site/site-header.tsx`, `site-footer.tsx` |

## Organisation du code

```
content/            les contenus, sans code
src/app/            les routes : quelques lignes chacune
src/views/          une page = un fichier, pour les deux langues
src/sections/home/  les sections de l'accueil
src/components/site/   les pièces communes (en-tête, footer, cartes, FAQ…)
src/components/scene/  la 3D : accueil, sphère, appareils
src/lib/content/    lecture et contrôle des fichiers de contenu
```

## Schéma des fichiers de données

Les schémas exacts sont dans `src/lib/content/schemas.ts`. Un champ manquant ou mal écrit arrête le build avec le nom du fichier : une fiche cassée ne part pas en ligne. Un texte visible s'écrit `{ "fr": "…", "en": "…" }`.

**Réalisation** (le nom du fichier donne l'adresse) : `titre`, `client`, `type`, `statut` (`Livré` ou `En cours`), `ordre`, `aLaUne`, `publie`, `resume`, `contexte`, `construit` (liste titre + texte), `chiffres` (liste valeur + libellé), `captures` (`src`, `alt`, `largeur`, `hauteur`, `cadre`), `illustration` (dessin si pas de capture), `liens`, `offresLiees`, `video`, `aCompleter`.

**Ajouter une réalisation** : copier un fichier, changer son contenu, déposer les captures dans `public/realisations/`. La page, la liste, le sitemap et `llms.txt` suivent. `publie: false` garde la fiche hors ligne.

**Offre** : `slug` par langue, `nom`, `titre`, `accroche`, `illustration`, `prix` (`null` affiche « Sur devis »), `delai`, `situations`, `fonctionnalites`, `preparation`, `horsTarif`, `demo`, `faq`, `realisationsLiees`, `articlesLies`, champs SEO, `aCompleter`.

**Article** : en-tête avec `titre`, `datePublication`, `dateMiseAJour`, `auteur`, `categorie`, `extrait`, champs SEO, `introduction`, `liens`, `sources`, `image` ; puis le texte en MDX. La version anglaise porte `articleFr`, le slug de l'article français.

**« À COMPLÉTER »** : ce qui est écrit dans `aCompleter` s'affiche en local et sur les previews, jamais en production. `pnpm a-completer` donne la liste.

## Choix techniques

- **Next.js 15 gardé**, avec ses mises en page par langue. Rien à réapprendre, et les démos de sites continuent de tourner.
- **JSON pour les fiches, MDX pour les articles**. Pas de CMS, pas d'abonnement : un fichier, un commit, c'est en ligne.
- **Tout est généré au build** (SSG). Seule exception : la page 404, rendue à la demande pour avoir le menu et la bonne langue.
- **Animations en CSS**, pilotées par le défilement (`animation-timeline`). Aucun JavaScript d'animation. Un navigateur qui ne connaît pas la fonction affiche la page telle quelle.
- **Une seule famille de caractères**, Gabarito, servie par `next/font`.
- **L'or est réservé** au bouton « Réserver un appel ». Le reste des couleurs vient du logo.
- **Redirections en 301** (`statusCode: 301`) : l'option `permanent` de Next répond 308.
- Uniquement des outils gratuits et open source.

## Comment marche la scène 3D de l'accueil

Tout est dans `src/components/scene/home/`. Three.js et GSAP, sans React Three Fiber. Le texte est du vrai HTML, rendu par le serveur ; la 3D passe derrière.

| Fichier | Rôle |
|---|---|
| `home-scene.tsx` | Place du canvas, charge la scène une fois la page affichée |
| `boot.ts` | Vérifie que l'appareil peut l'afficher, sinon version fixe |
| `engine.ts` | Le moteur unique : une boucle d'image, un canvas |
| `timeline.ts` | Début et fin de chaque scène et de chaque texte, en écrans de défilement |
| `camera.ts` | Trajet de la caméra, par clés : un jeu paysage, un jeu portrait |
| `world.ts` | Place des objets, route du fil |
| `dom.ts`, `layout.ts` | Mouvement des textes, mesures de la page |
| `scenes/` | Un fichier par scène, même interface : `prepare`, `update`, `dispose` |

- **Une seule progression**, celle du défilement. Chaque image s'en déduit : remonter montre les mêmes images que descendre. Le temps réel ne sert qu'à la vie de fond (le fil qui scintille).
- **Version fixe** si le visiteur demande moins d'animations, économise ses données, n'a pas WebGL ou pas JavaScript : le S en SVG et les textes à la suite.
- **Couper la 3D** : `NEXT_PUBLIC_SCENE=off`.
- **Figer un instant** : ouvrir `/?scene-debug`, puis dans la console `__scene.freeze({ at: 5.6, time: 3 })`.
- Les autres pages gardent le fond fixe de `scene-placeholder.tsx`.

## Vérifier

| Commande | Ce qu'elle contrôle |
|---|---|
| `pnpm build`, `pnpm lint`, `pnpm type-check` | Le code et les fichiers de contenu |
| `pnpm check:urls [adresse]` | Aucune ancienne adresse en 404, liens, images, H1, canoniques, JSON-LD |
| `pnpm check:routes` | Les démos restent hors de Google |
| `pnpm a-completer` | Ce qui manque encore |

## Phases suivantes

1. **Décisions et contenus.** Répondre aux questions de `RAPPORT-NUIT.md`, remplir les « À COMPLÉTER », valider l'accroche. Rien de technique ne bloque cette étape.
2. **Scène 3D, premier fil.** (fait) Conçue à part et validée par Joseph avant d'être intégrée. Le S se déroule en un fil lumineux dans le héros. Mesure sur un vrai téléphone moyen avant d'aller plus loin.
3. **Scène 3D, les objets.** (en cours : scènes 3 à 7 à finir) Un objet par section, puis le retour en S sur « Réserver un appel ». Les dessins des quatre panneaux peuvent rester ou laisser la place, un par un.
4. **Offres.** CRM, IA et publicités sont en ligne sur la branche, sur devis. Reste à compléter prix, exemples et preuves.
5. **Mise en ligne.** Fusion dans `main`, puis suivi de Google Search Console pendant quatre semaines, en particulier l'accueil et `/site-internet-dentiste`.
