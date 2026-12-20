"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DEFAULT_PHONE_COUNTRY } from "./phone-field";
import { reveal } from "./reveal";
import type { ContactValues, FieldErrors, FieldName } from "./types";
import { FIELD_ORDER, validateContact, validateField } from "./validate";

function emptyValues(offer: string): ContactValues {
  return {
    firstName: "",
    lastName: "",
    phone: "",
    phoneCountry: DEFAULT_PHONE_COUNTRY,
    email: "",
    message: "",
    offer,
  };
}

/** Clé d'idempotence : 128 bits aléatoires, en hexadécimal. */
function newKey(): string {
  if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export interface ContactFormState {
  /** Préfixe des `id` des champs : unique par formulaire affiché. */
  idPrefix: string;
  values: ContactValues;
  errors: FieldErrors;
  honeypotRef: React.RefObject<HTMLInputElement | null>;
  setField: (name: keyof ContactValues, value: string) => void;
  /** Vérifie un champ quand le visiteur le quitte, s'il a écrit quelque chose. */
  blurField: (name: keyof ContactValues, emailRequired: boolean) => void;
  setErrors: (errors: FieldErrors) => void;
  /** Lettres tapées dans le téléphone et effacées : message « chiffres seuls ». */
  rejectPhoneChars: () => void;
  clearError: (name: FieldName) => void;
  /** Vérifie tout et place le focus sur la première erreur. Vrai si tout est bon. */
  validate: (emailRequired: boolean, extra?: FieldErrors) => boolean;
  focusField: (name: FieldName) => void;
  /** Clé créée à l'ouverture du formulaire : un double envoi ne compte qu'une fois. */
  getKey: () => string;
  renewKey: () => void;
  reset: () => void;
}

/**
 * État des champs de contact. Tenu hors des formulaires pour qu'ils puissent se
 * remplacer (rendez-vous, demande de rappel) sans que le visiteur ressaisisse.
 */
export function useContactForm(idPrefix: string, initialOffer = ""): ContactFormState {
  const [values, setValues] = useState(() => emptyValues(initialOffer));
  const [errors, setErrors] = useState<FieldErrors>({});
  const honeypotRef = useRef<HTMLInputElement | null>(null);
  const keyRef = useRef("");
  // Vrai tant que le téléphone reste vide après des lettres effacées : la
  // vérification à l'envoi garde alors le message « chiffres seuls ».
  const phoneRejectedRef = useRef(false);

  useEffect(() => {
    keyRef.current = newKey();
  }, []);

  useEffect(() => {
    if (initialOffer) setValues((current) => ({ ...current, offer: initialOffer }));
  }, [initialOffer]);

  const focusField = useCallback(
    (name: FieldName) => {
      reveal(document.getElementById(`${idPrefix}-${name}`));
    },
    [idPrefix]
  );

  const clearError = useCallback((name: FieldName) => {
    setErrors((current) => {
      if (!(name in current)) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  }, []);

  const setField = useCallback(
    (name: keyof ContactValues, value: string) => {
      setValues((current) => ({ ...current, [name]: value }));
      if (name === "phone" && value) phoneRejectedRef.current = false;
      if (name !== "offer" && name !== "phoneCountry") clearError(name);
    },
    [clearError]
  );

  const rejectPhoneChars = useCallback(() => {
    phoneRejectedRef.current = true;
    setErrors((current) => ({ ...current, phone: "digits" }));
  }, []);

  const blurField = (name: keyof ContactValues, emailRequired: boolean) => {
    if (!values[name]) return;
    const code = validateField(name, values, emailRequired);
    if (code) setErrors((current) => ({ ...current, [name]: code }));
  };

  const validate = (emailRequired: boolean, extra: FieldErrors = {}) => {
    const found = { ...validateContact(values, emailRequired), ...extra };
    if (found.phone === "required" && phoneRejectedRef.current) found.phone = "digits";
    setErrors(found);
    const first =
      (extra.startsAt && "startsAt") || FIELD_ORDER.find((name) => name in found);
    if (first) focusField(first);
    return !first;
  };

  return {
    idPrefix,
    values,
    errors,
    honeypotRef,
    setField,
    blurField,
    setErrors,
    rejectPhoneChars,
    clearError,
    validate,
    focusField,
    getKey: () => keyRef.current || (keyRef.current = newKey()),
    renewKey: () => {
      keyRef.current = newKey();
    },
    reset: () => {
      setValues(emptyValues(initialOffer));
      setErrors({});
      phoneRejectedRef.current = false;
      keyRef.current = newKey();
    },
  };
}
