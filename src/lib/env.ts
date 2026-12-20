import { z } from "zod";

/** Variable facultative : une valeur vide vaut une variable absente. */
const optionalText = z
  .string()
  .optional()
  .transform((value) => value?.trim() || undefined);

/**
 * Adresse de base du CRM, sans barre finale. Une valeur illisible est ignorée
 * (et signalée dans les journaux) au lieu de faire tomber le site : le
 * formulaire retombe alors sur l'envoi par mail.
 */
const optionalBaseUrl = optionalText.transform((value) => {
  if (!value) return undefined;

  try {
    const url = new URL(value);
    if (url.protocol !== "https:" && url.protocol !== "http:") throw new Error();
    return value.replace(/\/+$/, "");
  } catch {
    console.error("CRM_API_URL n'est pas une adresse http(s) valide : CRM ignoré.");
    return undefined;
  }
});

const envSchema = z.object({
  RESEND_API_KEY: z.string().optional(),
  FROM_EMAIL: z.string().optional(),
  // Sans cette variable, le prospect ne reçoit pas d'email de confirmation.
  // Doit utiliser un domaine vérifié dans Resend.
  CONFIRMATION_FROM_EMAIL: z.string().optional(),
  AGENCY_EMAIL: z.string().optional(),
  NEXT_PUBLIC_GA_ID: z.string().optional(),
  // CRM de l'agence : demandes, créneaux et rendez-vous. Lus uniquement par le
  // code serveur (`src/features/lead/server/`), jamais envoyés au navigateur.
  // Sans ces deux variables, les demandes partent par mail seulement.
  CRM_API_URL: optionalBaseUrl,
  SITE_API_SECRET: optionalText,
  // Sel du hachage des adresses IP transmises au CRM. Facultatif : à défaut,
  // `SITE_API_SECRET` sert de sel.
  IP_HASH_SALT: optionalText,
});

export const ENV = envSchema.parse(process.env);
