/**
 * Limites des champs, communes au navigateur et au serveur. Elles suivent le
 * contrat de l'API du CRM : les changer ici les change des deux côtés.
 */
export const LIMITS = {
  name: 80,
  email: 254,
  message: 2000,
  page: 300,
  cta: 80,
  userAgent: 300,
} as const;

/** Champ piège : invisible, donc rempli seulement par un robot. */
export const HONEYPOT_FIELD = "site_url";

/**
 * Vrai si le texte contient un caractère de contrôle (C0, DEL, C1). Un texte
 * sur plusieurs lignes garde ses retours à la ligne et ses tabulations.
 */
export function hasControlChars(value: string, multiline = false): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (multiline && (code === 9 || code === 10 || code === 13)) continue;
    if (code < 32 || (code >= 127 && code <= 159)) return true;
  }
  return false;
}
