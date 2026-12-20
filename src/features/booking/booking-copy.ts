import { ROUTES } from "@/config/site";
import type { SiteLocale } from "@/i18n/locale";
import { linkLocalizer } from "@/lib/localized-routes";
import { getMessage } from "@/lib/site-messages";
import type { BookingCopy } from "./types";

const KEYS = [
  "loading",
  "dayLegend",
  "timeLegend",
  "detailsTitle",
  "duration",
  "zoneNote",
  "zoneWarning",
  "parisTime",
  "selected",
  "noneSelected",
  "submit",
  "submitting",
  "slotTaken",
  "callbackTitle",
  "callbackLead",
  "emptyLead",
  "confirmedTitle",
  "confirmedWhen",
  "confirmedCall",
  "confirmedMail",
  "remindersBoth",
  "remindersHour",
  "pendingTitle",
  "pendingText",
  "workLink",
] as const satisfies readonly (keyof BookingCopy)[];

/** Textes de la prise de rendez-vous, lus côté serveur et passés en prop. */
export function getBookingCopy(locale: SiteLocale): BookingCopy {
  return {
    ...(Object.fromEntries(
      KEYS.map((key) => [key, getMessage(locale, `booking.${key}`)])
    ) as Record<(typeof KEYS)[number], string>),
    workHref: linkLocalizer(locale)(ROUTES.work),
  };
}
