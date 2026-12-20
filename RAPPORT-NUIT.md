> **2026-12-20** : ce document décrit un état antérieur du site. La prise de rendez-vous passe désormais par le CRM Sitekept (créneaux libres proposés sur `/reserver-un-appel`), sans Calendly, Cal.com ni `NEXT_PUBLIC_BOOKING_URL`.

# Rapport de la nuit du 19 au 20 décembre 2026

La phase 1 de la refonte est construite sur la branche `refonte-v2`. Rien n'est en production, `main` n'a pas bougé.

**Preview** : https://web-landing-git-refonte-v2-jonathans-projects-8295665d.vercel.app

Elle demande d'être connecté à Vercel avec un compte de l'équipe. C'est le réglage du projet, je ne l'ai pas changé.

## À décider

1. **Prix : décidé le 20 décembre.** Site à 1 000 €, suivi en option à 35 € par mois, sans engagement, avec une modification par mois faite sous 5 jours ouvrés. Les prix restent affichés « TTC ». Reste à confirmer : le délai de 48 h pour le site.
2. **Référencement de l'accueil.** Le titre de la page d'accueil ne parle plus de « création de site internet ». C'est voulu, mais cette recherche amenait des affichages sur Google. `/tarifs`, `/offres` et les pages métier prennent le relais. D'accord pour ce choix ?
3. **Accroche.** Active : « Les outils qui font tourner votre business. » Les deux autres sont en commentaire dans `src/content/accueil.ts` :
   - « Arrêtez de bricoler. On construit. »
   - « Votre business, sans les tâches qui le ralentissent. »
4. **Pages en plus.** `/tarifs`, `/templates`, `/seo-geo` et 11 pages métier ne sont pas dans ton plan. Je les ai gardées, car elles sont en ligne et dans Google. On les garde ?
5. **Anciens projets.** Balinjera, PinckIt, LegitBrainrot, Comiz Global, Bismuth CPA et Ets Runi ne sont plus affichés. Leurs fiches existent, il suffit de passer `publie` à `true`. Lesquels remettre ?
6. **Accord des clients.** Ai-je le droit de citer 45Beach, Or HaKerem, IAFormaplus et Les Assureurs Experts ?
7. **Agenda en ligne.** « Réserver un appel » propose les créneaux libres du CRM Sitekept, avec un formulaire de repli. L'agenda externe (Cal.com, Calendly, `NEXT_PUBLIC_BOOKING_URL`) n'est plus utilisé.
8. **Mila.** La fiche indique « Projet Sitekept » comme client. C'est juste ?

## Ce qui est fait

- **Pages** : accueil, réalisations (liste et 4 fiches), offres (liste, CRM sur mesure, IA, campagnes publicitaires, site pour cabinet dentaire), blog, réserver un appel, mentions légales. En français et en anglais, comme avant.
- **Contenus hors du code** : une réalisation, une offre ou un article = un fichier. `PLAN-REFONTE.md` dit quoi changer et où.
- **Blog** : les 13 articles, dans les deux langues, aux mêmes adresses.
- **3D** : emplacement, repères de section et suivi du défilement prêts. Aucun modèle, aucune animation 3D. Le fond montre le S du logo à plat.
- **Le Vegeta** marche toujours dans le footer, avec ses images et son animation d'origine.
- **SEO et IA** : titres et descriptions par page, images de partage, `sitemap.xml`, `robots.txt`, `llms.txt`, données structurées, FAQ sur l'offre. Les robots d'IA sont autorisés.
- **Email de confirmation** envoyé aux prospects : les questions parlent maintenant de leur activité et de leurs outils, plus seulement d'un site. À relire dans `src/features/contact-form/confirmation-email.ts`.

## Vérifications

| Contrôle | Résultat |
|---|---|
| Build, lint, types, en local et sur Vercel (build) | OK |
| 76 anciennes adresses testées | Aucune 404 |
| 86 pages, liens et images internes | Aucun lien mort, un seul H1 par page |
| Texte des articles comparé à l'ancien site (806 éléments) | Rien ne manque, seul le prix a changé dans 6 textes |
| Preview ouverte dans Chrome (avant l'ajout des trois offres) | 80 pages répondent, redirections OK |
| Menu mobile, page 404, formulaire vide bloqué | OK |

**Lighthouse mobile**, en local, une mesure par page :

| Page | Performance | Accessibilité | Bonnes pratiques | SEO | LCP | CLS |
|---|---|---|---|---|---|---|
| Accueil | 100 | 100 | 96 | 100 | 1,1 s | 0 |
| Un article | 100 | 100 | 96 | 100 | 1,1 s | 0 |
| Offre cabinet dentaire | 100 | 100 | 96 | 100 | 1,1 s | 0 |
| Liste des offres | 100 | 100 | 96 | 100 | 1,1 s | 0 |
| Offre CRM | 100 | 100 | 96 | 100 | 1,1 s | 0 |

Ces scores sont mesurés sur mon serveur local : attends-toi à un peu moins en ligne. Le 96 vient de deux scripts Vercel qui n'existent pas en local. L'INP ne se mesure qu'avec de vrais visiteurs ; le temps de blocage, qui en donne une idée, est à 0 ms.

**Pas testé** : l'envoi réel du formulaire, pour ne pas t'envoyer de faux message. Safari et Firefox non plus, ni un vrai téléphone : Xcode et Firefox ne sont pas installés sur ce Mac. À faire avant la mise en ligne : ouvrir la preview sur un iPhone.

## Anciennes adresses et nouvelles adresses

### Redirigées en 301

| Ancienne | Nouvelle |
|---|---|
| `/realization` | `/realisations` |
| `/realization/*` (anciennes captures) | `/realisations` |
| `/template` | `/templates` |
| `/site-internet-dentiste` | `/offres/site-cabinet-dentaire` |
| `/en/dentist-website` | `/en/offers/dental-practice-website` |

### Articles : adresses inchangées

| Article | Français | Anglais |
|---|---|---|
| Checklist SEO : 20 points à vérifier avant de mettre un site en ligne | `/blog/checklist-seo-avant-mise-en-ligne` | `/en/blog/pre-launch-seo-checklist` |
| Comment se passe la livraison d’un site web chez Sitekept ? | `/blog/comment-se-passe-la-livraison-d-un-site-web-chez-sitekept` | `/en/blog/how-website-delivery-works-at-sitekept` |
| Louer ou posséder son site : ce que coûte vraiment un abonnement | `/blog/louer-ou-posseder-son-site-internet` | `/en/blog/rent-or-own-your-website` |
| Pourquoi posséder 100\_% de son site sans abonnement change la relation avec son prestataire | `/blog/posseder-son-site-sans-abonnement` | `/en/blog/own-your-website-without-a-subscription` |
| Pourquoi avoir un site qui nous appartient à 100 % change tout | `/blog/pourquoi-avoir-un-site-qui-nous-appartient-a-100-change-tout` | `/en/blog/why-owning-your-website-changes-everything` |
| Pourquoi l’optimisation au référencement naturel est importante et ce qu’elle apporte réellement | `/blog/pourquoi-optimisation-referencement-naturel-importante` | `/en/blog/why-seo-optimization-matters` |
| Qu’est-ce que le SEO et le GEO ? | `/blog/qu-est-ce-que-le-seo-et-le-geo` | `/en/blog/what-are-seo-and-geo` |
| Récupérer son site web chez un prestataire : le guide complet | `/blog/recuperer-son-site-web-chez-un-prestataire` | `/en/blog/get-your-website-back-from-a-provider` |
| Site internet de dentiste : ce que vous avez le droit de publier, et ce qui reste interdit | `/blog/site-internet-dentiste-ce-que-l-on-peut-publier` | `/en/blog/dentist-website-what-you-can-publish` |
| Ce qu'un site optimisé SEO et GEO doit faire pour rester visible sur Google et dans les interfaces IA | `/blog/site-optimise-seo-geo` | `/en/blog/seo-geo-optimized-website` |
| Site de restaurant : menu, prix et allergènes, ce que la réglementation impose vraiment | `/blog/site-restaurant-menu-prix-allergenes` | `/en/blog/restaurant-website-menu-prices-allergens` |
| Un site sans référencement peut s’avérer inutile : une vitrine que personne ne voit, c’est comme si elle n’existait pas | `/blog/site-sans-referencement-peut-devenir-inutile` | `/en/blog/website-without-seo-can-become-useless` |
| Pourquoi un site rapide à lancer compte autant pour une PME ou un indépendant | `/blog/site-web-rapide-pme-independant` | `/en/blog/fast-website-for-small-businesses` |

Les articles n'avaient pas d'image. Le format en accepte une. Dans le corps des articles, seuls le lien vers l'ancienne page dentiste et le prix du site ont été mis à jour.

### Autres adresses inchangées

Français : `/`, `/blog`, `/mentions-legales`, `/privacy`, `/seo-geo`, `/site-internet-agence-immobiliere`, `/site-internet-architecte-interieur`, `/site-internet-avocat`, `/site-internet-boulangerie`, `/site-internet-entreprise-nettoyage`, `/site-internet-fleuriste`, `/site-internet-patisserie`, `/site-internet-plombier`, `/site-internet-reparation-informatique`, `/site-internet-restaurant`, `/site-internet-salon-de-coiffure`, `/tarifs`, `/templates`, `/terms`, `/llms.txt`, `/robots.txt`, `/sitemap.xml`, `/opengraph-image`.

Anglais : `/en`, `/en/bakery-website`, `/en/blog`, `/en/cleaning-company-website`, `/en/computer-repair-website`, `/en/florist-website`, `/en/hair-salon-website`, `/en/interior-designer-website`, `/en/law-firm-website`, `/en/legal-notice`, `/en/our-work`, `/en/pastry-shop-website`, `/en/plumber-website`, `/en/pricing`, `/en/privacy`, `/en/real-estate-agency-website`, `/en/restaurant-website`, `/en/seo-geo`, `/en/templates`, `/en/terms`, `/en/opengraph-image`.

Les démos de sites gardent aussi leurs adresses.

## À COMPLÉTER

Ces points s'affichent dans un encadré jaune sur la preview, jamais en production. `pnpm a-completer` redonne la liste.

**45Beach et Or HaKerem**
- Captures du CRM avec des données fictives : les vrais écrans montrent des clients.
- Lien, capture ou vidéo de la visite 3D.
- Chiffres d'usage du CRM, s'ils existent.

**IAFormaplus**
- Chiffres (demandes, inscriptions), s'ils existent.

**Les Assureurs Experts**
- Captures : celle du dépôt était cassée et leur site porte un décor de Noël en ce moment. Un dessin la remplace.
- Liste précise de ce qui est livré et de ce qui reste.

**Offres CRM, IA et publicités** (affichées « Sur devis »)
- Prix de départ et délais, si tu veux les montrer. Ton registre de novembre prévoyait les pubs à partir de 300 € par mois, plus le budget de diffusion.
- CRM : à qui appartiennent le code et les données à la livraison.
- IA : fournisseur utilisé et lieu de stockage des données, un exemple concret.
- Publicités : plateformes proposées, une campagne à montrer. Je n'en ai trouvé aucune.

**Cabinet dentaire**
- Aucun cabinet livré trouvé dans le dépôt : ajouter une réalisation dès qu'il y en a une.

**Mentions légales et conditions** (Joseph s'en occupe, obligatoires avant la mise en ligne)
- Raison sociale, forme juridique, SIREN / SIRET, TVA, siège social, directeur de la publication. Ces mentions, elles, restent visibles en production : elles manquaient déjà sur le site actuel.

**Anciens projets non publiés**
- Texte « ce qu'on a construit » à écrire pour les six, captures à refaire pour Bismuth CPA, Comiz Global et LegitBrainrot.
- PinckIt : l'ancien texte parlait de gestion de projets, la capture montrait une application de vidéos de cuisine. À trancher.

## Bon à savoir

- L'ancienne fiche « Orhakerem » décrivait un cabinet d'avocats. C'était faux, elle est remplacée.
- Avec Node 25, `pnpm dev` plante sur une erreur `localStorage`, à cause de Next 15 et non de la refonte. Utiliser Node 22, ou lancer `NODE_OPTIONS=--no-experimental-webstorage pnpm dev`.
- Le travail est dans le dossier `~/Documents/sitekept-weblaunding-refonte-v2`. Ton dossier habituel n'a pas été touché.
