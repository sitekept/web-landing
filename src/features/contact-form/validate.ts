import { isValidPhoneNumber } from "libphonenumber-js";
import { LIMITS, hasControlChars } from "./limits";
import type {
  ContactValues,
  FieldErrorCode,
  FieldErrors,
  FieldName,
  FormCopy,
} from "./types";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function checkLine(value: string, max: number): FieldErrorCode | undefined {
  const text = value.trim();
  if (!text) return "required";
  if (text.length > max) return "tooLong";
  if (hasControlChars(text)) return "chars";
  return undefined;
}

/** Vérifie un champ. `undefined` : rien à corriger. */
export function validateField(
  name: keyof ContactValues,
  values: ContactValues,
  emailRequired: boolean
): FieldErrorCode | undefined {
  switch (name) {
    case "firstName":
    case "lastName":
      return checkLine(values[name], LIMITS.name);
    case "phone":
      if (!values.phone) return "required";
      return isValidPhoneNumber(values.phone) ? undefined : "invalid";
    case "email": {
      const email = values.email.trim();
      if (!email) return emailRequired ? "required" : undefined;
      if (email.length > LIMITS.email) return "tooLong";
      return EMAIL.test(email) ? undefined : "invalid";
    }
    case "message":
      if (values.message.length > LIMITS.message) return "tooLong";
      return hasControlChars(values.message, true) ? "chars" : undefined;
    default:
      return undefined;
  }
}

/** Ordre de lecture du formulaire : sert à placer le focus sur la première erreur. */
export const FIELD_ORDER = [
  "firstName",
  "lastName",
  "phone",
  "email",
  "message",
] as const satisfies readonly (keyof ContactValues)[];

export function validateContact(
  values: ContactValues,
  emailRequired: boolean
): FieldErrors {
  const errors: FieldErrors = {};
  for (const name of FIELD_ORDER) {
    const code = validateField(name, values, emailRequired);
    if (code) errors[name] = code;
  }
  return errors;
}

/** Phrase affichée sous le champ pour un code d'erreur. */
export function errorText(
  copy: FormCopy,
  field: FieldName,
  code: FieldErrorCode
): string {
  const { errors } = copy;
  if (code === "chars") return errors.chars;
  if (code === "tooLong") {
    const max = field === "message" ? LIMITS.message : field === "email" ? LIMITS.email : LIMITS.name;
    return errors.tooLong.replace("{max}", String(max));
  }

  switch (field) {
    case "firstName":
      return errors.firstNameRequired;
    case "lastName":
      return errors.lastNameRequired;
    case "phone":
      if (code === "digits") return errors.phoneDigits;
      return code === "required" ? errors.phoneRequired : errors.phoneInvalid;
    case "email":
      return code === "required" ? errors.emailRequired : errors.emailInvalid;
    case "startsAt":
      return errors.startsAtRequired;
    default:
      return errors.chars;
  }
}
