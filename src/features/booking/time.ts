import type { SiteLocale } from "@/i18n/locale";
import type { SlotDay } from "./types";

export const PARIS = "Europe/Paris";

const INTL_LOCALE: Record<SiteLocale, string> = { fr: "fr-FR", en: "en-GB" };

/** Fuseau du navigateur, Paris à défaut. */
export function getVisitorZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || PARIS;
  } catch {
    return PARIS;
  }
}

function dayKey(iso: string, zone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: zone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

/**
 * Range les créneaux par jour du visiteur. Le CRM les groupe par jour de
 * Paris : vu de Montréal ou de Tokyo, un créneau peut tomber la veille ou le
 * lendemain. Les jours sans créneau à venir sont retirés.
 */
export function groupByLocalDay(slots: string[], zone: string): SlotDay[] {
  const now = Date.now();
  const days = new Map<string, string[]>();

  for (const slot of [...new Set(slots)].sort((a, b) => Date.parse(a) - Date.parse(b))) {
    if (!(Date.parse(slot) > now)) continue;
    const key = dayKey(slot, zone);
    days.set(key, [...(days.get(key) ?? []), slot]);
  }

  return [...days].map(([key, daySlots]) => ({ key, slots: daySlots }));
}

/** « mar. », « 23 », « déc. » : les trois lignes d'un bouton de jour. */
export function dayParts(iso: string, zone: string, locale: SiteLocale) {
  const parts = new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    timeZone: zone,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).formatToParts(new Date(iso));
  const read = (type: string) => parts.find((part) => part.type === type)?.value ?? "";

  return { weekday: read("weekday"), day: read("day"), month: read("month") };
}

/** « mardi 23 décembre ». */
export function formatDay(iso: string, zone: string, locale: SiteLocale): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    timeZone: zone,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(iso));
}

/** « 10:30 », sur 24 heures dans les deux langues. */
export function formatTime(iso: string, zone: string, locale: SiteLocale): string {
  return new Intl.DateTimeFormat(INTL_LOCALE[locale], {
    timeZone: zone,
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(iso));
}

/** « Europe/Paris (heure normale d'Europe centrale) ». */
export function zoneLabel(zone: string, locale: SiteLocale, at = new Date()): string {
  const id = zone.replace(/_/g, " ");
  try {
    const name = new Intl.DateTimeFormat(INTL_LOCALE[locale], {
      timeZone: zone,
      timeZoneName: "long",
    })
      .formatToParts(at)
      .find((part) => part.type === "timeZoneName")?.value;
    return name ? `${id} (${name})` : id;
  } catch {
    return id;
  }
}
