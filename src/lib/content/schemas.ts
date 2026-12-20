import { z } from "zod";
import { OFFER_IDS, type OfferId, type ServiceId } from "@/content/pricing";

/** Dessins de `src/components/site/vignettes`. */
const illustration = z.enum(["crm", "ia", "pubs", "sites"]);

/** Briques communes aux fichiers de `content/`. Les clés sont en français. */
export const texteBilingue = z
  .object({ fr: z.string().min(1), en: z.string().min(1) })
  .strict();

export const capture = z
  .object({
    /** Chemin sous `public/`, par exemple `/realisations/mila-accueil.webp`. */
    src: z.string().startsWith("/"),
    /** Dimensions réelles du fichier : elles réservent la place à l'écran. */
    largeur: z.number().int().positive(),
    hauteur: z.number().int().positive(),
    cadre: z.enum(["ordinateur", "mobile"]),
    alt: texteBilingue,
  })
  .strict();

const slug = z
  .string()
  .regex(/^[a-z0-9-]+$/, "minuscules, chiffres et tirets uniquement");

/** Identifiants des services (`src/content/services.ts`). */
const serviceId = z.enum([
  "site-internet",
  "crm-back-office",
  "ia-automatisation",
  "reseaux-sociaux-publicite",
] as const satisfies readonly ServiceId[]);

/** Identifiant d'une offre de `src/content/pricing.ts`. */
const offerId = z.enum(OFFER_IDS as [OfferId, ...OfferId[]]);

const dateIso = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "date attendue au format AAAA-MM-JJ, entre guillemets");

export const realisationSchema = z
  .object({
    titre: texteBilingue,
    client: z.string().min(1),
    type: texteBilingue,
    statut: z.enum(["Livré", "En cours"]),
    /** Ordre d'affichage, du plus petit au plus grand. */
    ordre: z.number(),
    aLaUne: z.boolean(),
    /** `false` : le fichier est gardé, la page n'existe pas. */
    publie: z.boolean(),
    resume: texteBilingue,
    /**
     * Description pour les moteurs, quand `resume` sort de 110 à 165 signes.
     * Faite seulement de phrases déjà écrites dans la fiche.
     */
    metaDescription: texteBilingue.optional(),
    contexte: texteBilingue,
    construit: z.array(
      z.object({ titre: texteBilingue, texte: texteBilingue }).strict()
    ),
    chiffres: z.array(
      z.object({ valeur: z.string().min(1), libelle: texteBilingue }).strict()
    ),
    captures: z.array(capture),
    /** Dessin affiché dans les listes quand il n'y a pas de capture. */
    illustration: illustration.optional(),
    liens: z.array(
      z.object({ url: z.string().url(), label: texteBilingue }).strict()
    ),
    /** Services utilisés sur le projet : liens vers les pages service. */
    services: z.array(serviceId).min(1),
    /** Offre de `pricing.ts` qui correspond clairement au projet, s'il y en a une. */
    offre: z.enum(["site", "site-crm", "ia"]).optional(),
    /** Adresse d'un fichier vidéo (mp4 ou webm), ou `null`. */
    video: z.string().min(1).nullable(),
    /** Ce qui manque. Visible hors production seulement. */
    aCompleter: z.array(z.string().min(1)),
  })
  .strict();

export const offreSchema = z
  .object({
    slug: z.object({ fr: slug, en: slug }).strict(),
    nom: texteBilingue,
    ordre: z.number(),
    publie: z.boolean(),
    titre: texteBilingue,
    seoTitre: texteBilingue,
    seoDescription: texteBilingue,
    accroche: texteBilingue,
    introduction: texteBilingue,
    /** Dessin affiché dans la liste des offres. */
    illustration: illustration.optional(),
    /**
     * Offre de `pricing.ts` vendue par cette page : le prix et le délai
     * affichés en viennent, aucun montant n'est écrit dans le fichier.
     */
    offre: offerId,
    /** Texte sous le prix, sans montant. `null` : pas de bloc prix. */
    prix: z.object({ detail: texteBilingue }).strict().nullable(),
    /** Texte sous le délai, sans durée. `null` : pas de bloc délai. */
    delai: z.object({ detail: texteBilingue }).strict().nullable(),
    situations: z
      .object({ titre: texteBilingue, elements: z.array(texteBilingue).min(1) })
      .strict(),
    fonctionnalites: z
      .object({
        titre: texteBilingue,
        elements: z
          .array(z.object({ titre: texteBilingue, texte: texteBilingue }).strict())
          .min(1),
      })
      .strict(),
    preparation: z
      .object({ titre: texteBilingue, elements: z.array(texteBilingue).min(1) })
      .strict(),
    horsTarif: texteBilingue.nullable(),
    faq: z
      .array(z.object({ question: texteBilingue, reponse: texteBilingue }).strict())
      .min(1),
    /** Noms de fichiers de `content/realisations/`, sans extension. */
    realisationsLiees: z.array(slug),
    /** Noms de fichiers de `content/blog/fr/`, sans extension. */
    articlesLies: z.array(slug),
    aCompleter: z.array(z.string().min(1)),
  })
  .strict();

export const articleSchema = z
  .object({
    titre: z.string().min(1),
    /** Version anglaise seulement : nom du fichier français traduit. */
    articleFr: slug.optional(),
    datePublication: dateIso,
    dateMiseAJour: dateIso,
    auteur: z.string().min(1),
    categorie: z.string().min(1),
    /** Service du registre (`src/content/services.ts`) dont l'article relève. */
    service: z.enum([
      "site-internet",
      "crm-back-office",
      "ia-automatisation",
      "reseaux-sociaux-publicite",
    ] as const satisfies readonly ServiceId[]),
    /** Sujets de l'article, identiques en FR et en EN : ils rapprochent les articles proches. */
    motsCles: z.array(slug).default([]),
    extrait: z.string().min(1),
    seoTitre: z.string().min(1),
    seoDescription: z.string().min(1),
    introduction: z.string().min(1),
    /** Image d'en-tête facultative, sous `public/`. */
    image: z
      .object({
        src: z.string().startsWith("/"),
        largeur: z.number().int().positive(),
        hauteur: z.number().int().positive(),
        alt: z.string().min(1),
      })
      .strict()
      .optional(),
    appelTitre: z.string().min(1),
    appelTexte: z.string().min(1),
    liens: z
      .array(z.object({ href: z.string(), label: z.string() }).strict())
      .default([]),
    sources: z
      .array(z.object({ label: z.string(), url: z.string().url() }).strict())
      .default([]),
  })
  .strict();

export type Capture = z.infer<typeof capture>;
export type RealisationData = z.infer<typeof realisationSchema>;
export type OffreData = z.infer<typeof offreSchema>;
export type ArticleData = z.infer<typeof articleSchema>;
