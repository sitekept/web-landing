import { ROUTES, SITE } from "@/config/site";
import { OFFERS, OFFER_IDS } from "@/content/pricing";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { getMessage } from "@/lib/site-messages";
import type { FormCopy } from "./types";

const LABEL_KEYS = [
  "firstName",
  "lastName",
  "phone",
  "phoneCountry",
  "phoneHint",
  "email",
  "message",
  "messagePlaceholder",
  "messageLimit",
  "offer",
  "offerNone",
  "optional",
  "honeypot",
] as const;

const ERROR_KEYS = [
  "firstNameRequired",
  "lastNameRequired",
  "phoneRequired",
  "phoneInvalid",
  "phoneDigits",
  "emailRequired",
  "emailInvalid",
  "startsAtRequired",
  "tooLong",
  "chars",
  "summary",
  "rate",
  "generic",
] as const;

const LEAD_KEYS = ["submit", "submitting", "successTitle", "successText"] as const;

function pick<Key extends string>(locale: SiteLocale, keys: readonly Key[]) {
  return Object.fromEntries(
    keys.map((key) => [key, getMessage(locale, `contactForm.${key}`)])
  ) as Record<Key, string>;
}

const cache = new Map<SiteLocale, FormCopy>();

/**
 * Textes des formulaires, lus côté serveur et passés en prop aux composants
 * client. Le même objet est rendu à chaque appel : une page qui porte plusieurs
 * boutons d'offre ne l'inscrit qu'une fois dans sa charge utile.
 */
export function getFormCopy(locale: SiteLocale): FormCopy {
  const cached = cache.get(locale);
  if (cached) return cached;

  const copy: FormCopy = {
    locale,
    labels: pick(locale, LABEL_KEYS),
    errors: pick(locale, ERROR_KEYS),
    lead: pick(locale, LEAD_KEYS),
    privacy: {
      text: getMessage(locale, "contactForm.privacy"),
      link: getMessage(locale, "contactForm.privacyLink"),
      href: linkLocalizer(locale)(ROUTES.privacy),
    },
    direct: {
      email: SITE.email,
      phoneDisplay: SITE.phone.display,
      phoneHref: `tel:${SITE.phone.e164}`,
    },
    offers: OFFER_IDS.map((id) => ({ id, label: OFFERS[id].label[locale] })),
  };

  cache.set(locale, copy);
  return copy;
}
