import type { SiteLocale } from "@/i18n/locale";
import type { SlotDay } from "./types";

const PARIS = "Europe/Paris";

const INTL_LOCALE: Record<SiteLocale, string> = { fr: "fr-FR", en: "en-GB" };

/**
 * Fuseau du navigateur, Paris à défaut. Il est transmis au CRM avec le
 * rendez-vous ; l'affichage, lui, est toujours à l'heure de Paris.
 */
export function getVisitorZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || PARIS;
  } catch {
    return PARIS;
  }
}

/** Vrai quand la montre du visiteur ne donne pas l'heure de Paris à ce moment-là. */
export function isOffParisTime(iso: string): boolean {
  const clock = (timeZone: string) =>
    new Intl.DateTimeFormat("en-GB", {
      timeZone,
      dateStyle: "short",
      timeStyle: "short",
    }).format(new Date(iso));

  try {
    return clock(getVisitorZone()) !== clock(PARIS);
  } catch {
    // Fuseau que le navigateur nomme sans savoir le lire : on prévient quand même.
    return true;
  }
}

/** Jour de Paris, `YYYY-MM-DD`. */
function dayKey(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: PARIS,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

/**
 * Range les créneaux par jour de Paris, où que soit le visiteur. Les jours sans
 * créneau à venir sont retirés.
 */
export function groupByParisDay(slots: string[]): SlotDay[] {
  const now = Date.now();
  const days = new Map<string, string[]>();

  for (const slot of [...new Set(slots)].sort((a, b) => Date.parse(a) - Date.parse(b))) {
    if (!(Date.parse(slot) > now)) continue;
    const key = dayKey(slot);
    days.set(key, [...(days.get(key) ?? []), slot]);
  }

  return [...days].map(([key, daySlots]) => ({ key, slots: daySlots }));
}

/** « mar. », « 23 », « déc. » : les trois lignes d'un bouton de jour, à Paris. */
export function dayParts(iso: string, locale: SiteLocale) {
  const parts = new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    timeZone: PARIS,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).formatToParts(new Date(iso));
  const read = (type: string) => parts.find((part) => part.type === type)?.value ?? "";

  return { weekday: read("weekday"), day: read("day"), month: read("month") };
}

/** « mardi 23 décembre », à Paris. */
export function formatDay(iso: string, locale: SiteLocale): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    timeZone: PARIS,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(iso));
}

/** « 10:30 » à Paris, sur 24 heures dans les deux langues. */
export function formatTime(iso: string, locale: SiteLocale): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    timeZone: PARIS,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(iso));
}
