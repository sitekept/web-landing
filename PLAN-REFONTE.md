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
| L'accroche du héros (3 propositions, 1 active) | `src/content/accueil.ts` |
| Les textes de l'accueil | `src/content/accueil.ts` |
| L'ordre des sections de l'accueil | `src/views/home.tsx` |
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
src/components/scene/  l'emplacement de la 3D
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

## Comment la scène 3D se branchera

Tout est dans `src/components/scene/`.

| Fichier | Rôle | État |
|---|---|---|
| `scene-placeholder.tsx` | Fond fixe derrière toutes les pages, avec le S du logo à plat | Fait |
| `scene-slot.tsx` | Charge la scène après la page, dans le navigateur seulement | Fait |
| `scene.tsx` | **La scène React Three Fiber ira ici** | Vide |
| `scroll-progress.ts`, `use-scroll-progress.ts` | Progression du défilement, globale et par section | Fait |
| `scene-anchor.tsx` | Repère au début de chaque section | Posé partout |

1. `pnpm add three @react-three/fiber`, puis écrire le `<Canvas>` dans `scene.tsx`.
2. La scène lit la progression à chaque image, sans re-rendre React :
   ```tsx
   useFrame(() => {
     const { global, sections } = getScrollSnapshot();
     // sections.methode?.progress va de 0 à 1 pendant la traversée de la section
   });
   ```
3. Chaque section de l'accueil a son repère : `hero`, `construire`, `realisations`, `methode`, `contact`. Les autres pages ont au moins `entete`, et presque toutes `contact`.
4. Activer avec `NEXT_PUBLIC_SCENE=on`. `debug` affiche les valeurs en direct à l'écran.

Points déjà réglés :

- la scène vit dans le layout : elle reste montée quand on change de page ;
- `three` sera dans un fichier à part, chargé une fois la page affichée : le premier affichage ne change pas ;
- elle ne se charge pas si le visiteur a demandé moins d'animations ou économise ses données : le S à plat reste ;
- le fond est fixe et hors du flux : la mise en page ne bouge pas quand la scène arrive ;
- le tracé du S est dans `src/config/logo.ts` : la scène peut en partir pour dérouler le fil.

À savoir : tout en bas de l'accueil, `contact` s'arrête vers 0,8 car le footer est dessous. Pour refermer le S sur le bouton, viser 0,7 à 0,8, ou utiliser `global`, qui atteint 1.

Panneaux clairs : ils cachent le fond, exprès, pour la lecture. La scène se verra dans le héros, entre les panneaux, dans la méthode et dans l'appel final.

## Vérifier

| Commande | Ce qu'elle contrôle |
|---|---|
| `pnpm build`, `pnpm lint`, `pnpm type-check` | Le code et les fichiers de contenu |
| `pnpm check:urls [adresse]` | Aucune ancienne adresse en 404, liens, images, H1, canoniques, JSON-LD |
| `pnpm check:routes` | Les démos restent hors de Google |
| `pnpm a-completer` | Ce qui manque encore |

## Phases suivantes

1. **Décisions et contenus.** Répondre aux questions de `RAPPORT-NUIT.md`, remplir les « À COMPLÉTER », valider l'accroche. Rien de technique ne bloque cette étape.
2. **Scène 3D, premier fil.** Conçue à part et validée par Joseph avant d'être intégrée. Le S se déroule en un fil lumineux dans le héros. Mesure sur un vrai téléphone moyen avant d'aller plus loin.
3. **Scène 3D, les objets.** Un objet par section, puis le retour en S sur « Réserver un appel ». Les dessins des quatre panneaux peuvent rester ou laisser la place, un par un.
4. **Offres.** CRM, IA et publicités sont en ligne sur la branche, sur devis. Reste à compléter prix, exemples et preuves.
5. **Mise en ligne.** Fusion dans `main`, puis suivi de Google Search Console pendant quatre semaines, en particulier l'accueil et `/site-internet-dentiste`.
