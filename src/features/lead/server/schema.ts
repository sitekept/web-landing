import "server-only";
import {
  isSupportedCountry,
  parsePhoneNumberFromString,
  type CountryCode,
} from "libphonenumber-js";
import { z } from "zod";
import { OFFER_IDS, type OfferId } from "@/content/pricing";
import { LIMITS, hasControlChars } from "@/features/contact-form/limits";
import type { FieldErrorCode } from "@/features/contact-form/types";
import type { SiteLocale } from "@/i18n/locale";

/** Les messages des erreurs Zod sont les codes renvoyés au navigateur. */
const REQUIRED = { required_error: "required", invalid_type_error: "invalid" };
const blankToUndefined = (value: unknown) =>
  typeof value === "string" && value.trim() === "" ? undefined : value;

const line = (max: number) =>
  z
    .string(REQUIRED)
    .trim()
    .min(1, "required")
    .max(max, "tooLong")
    .refine((value) => !hasControlChars(value), "chars");

const email = z
  .string(REQUIRED)
  .trim()
  .max(LIMITS.email, "tooLong")
  .email("invalid");

const leadFields = {
  firstName: line(LIMITS.name),
  lastName: line(LIMITS.name),
  phone: z.string(REQUIRED).trim().min(1, "required").max(40, "invalid"),
  phoneCountry: z.preprocess(
    (value) => (typeof value === "string" ? value.trim().toUpperCase() : undefined),
    z.string().regex(/^[A-Z]{2}$/).optional().catch(undefined)
  ),
  email: z.preprocess(blankToUndefined, email.optional()),
  message: z.preprocess(
    blankToUndefined,
    z
      .string({ invalid_type_error: "invalid" })
      .max(LIMITS.message + 200, "tooLong")
      .transform((value) => value.replace(/\r\n?/g, "\n").trim())
      .pipe(
        z
          .string()
          .max(LIMITS.message, "tooLong")
          .refine((value) => !hasControlChars(value, true), "chars")
      )
      .optional()
  ),
  offer: z.preprocess(
    blankToUndefined,
    z.enum(OFFER_IDS as [OfferId, ...OfferId[]], { message: "invalid" }).optional()
  ),
  // Provenance : une valeur abîmée est remplacée, elle ne bloque pas la demande.
  page: z
    .string()
    .max(LIMITS.page)
    .refine((value) => value.startsWith("/") && !hasControlChars(value))
    .catch("/"),
  cta: z
    .string()
    .regex(/^[a-z0-9][a-z0-9-]*$/i)
    .max(LIMITS.cta)
    .catch("inconnu"),
  locale: z.enum(["fr", "en"]).catch("fr"),
  idempotencyKey: z
    .string()
    .regex(/^[A-Za-z0-9_-]{8,80}$/)
    .optional()
    .catch(undefined),
};

function isTimeZone(value: string): boolean {
  try {
    new Intl.DateTimeFormat("en", { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

const appointmentFields = {
  ...leadFields,
  email: z.preprocess(blankToUndefined, email),
  // La chaîne est gardée telle quelle : c'est celle que le CRM a donnée.
  startsAt: z
    .string(REQUIRED)
    .max(40, "invalid")
    .datetime({ message: "invalid" })
    .refine((value) => Date.parse(value) > Date.now(), "invalid"),
  timezone: z
    .string()
    .max(64)
    .refine(isTimeZone)
    .catch("Europe/Paris"),
};

export interface ValidSubmission {
  firstName: string;
  lastName: string;
  /** E.164. */
  phone: string;
  /** ISO-2, en majuscules. */
  phoneCountry: string;
  email?: string;
  message?: string;
  offer?: OfferId;
  page: string;
  cta: string;
  locale: SiteLocale;
  idempotencyKey?: string;
  startsAt?: string;
  timezone?: string;
}

export type ParseResult =
  | { ok: true; data: ValidSubmission }
  | { ok: false; fields: Record<string, FieldErrorCode> };

const leadSchema = z.object(leadFields);
const appointmentSchema = z.object(appointmentFields);

const CODES: readonly string[] = ["required", "invalid", "tooLong", "chars"];

/**
 * Valide une demande (`appointment` : avec mail obligatoire, créneau et
 * fuseau). Le téléphone ressort au format E.164, avec son pays ISO-2. Un numéro
 * sans indicatif est lu avec le pays choisi, la France à défaut.
 */
export function parseSubmission(raw: unknown, appointment: boolean): ParseResult {
  const parsed = appointment
    ? appointmentSchema.safeParse(raw)
    : leadSchema.safeParse(raw);

  if (!parsed.success) {
    const errors: Record<string, FieldErrorCode> = {};
    for (const issue of parsed.error.issues) {
      const name = String(issue.path[0] ?? "form");
      errors[name] ??= CODES.includes(issue.message)
        ? (issue.message as FieldErrorCode)
        : "invalid";
    }
    // Le numéro est vérifié même quand un autre champ est refusé : le visiteur
    // voit toutes les corrections à faire en une fois.
    const input = (raw ?? {}) as Record<string, unknown>;
    if (!errors.phone && typeof input.phone === "string") {
      if (!readPhone(input.phone, input.phoneCountry)) errors.phone = "invalid";
    }
    return { ok: false, fields: errors };
  }

  const { phoneCountry, ...data } = parsed.data;
  const phone = readPhone(data.phone, phoneCountry);
  if (!phone) return { ok: false, fields: { phone: "invalid" } };

  return { ok: true, data: { ...data, ...phone } };
}

/** Numéro valide au format E.164 et son pays ISO-2, ou `null`. */
function readPhone(value: string, selected: unknown) {
  const chosen = typeof selected === "string" ? selected.trim().toUpperCase() : "";
  const country: CountryCode = isSupportedCountry(chosen) ? chosen : "FR";
  const phone = parsePhoneNumberFromString(value, country);
  if (!phone?.isValid()) return null;

  return { phone: phone.number as string, phoneCountry: phone.country ?? country };
}
