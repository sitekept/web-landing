"use client";

import type { ReactNode } from "react";
import { HONEYPOT_FIELD, LIMITS } from "./limits";
import { PhoneField } from "./phone-field";
import { ERROR_CLASS, FIELD_CLASS, LABEL_CLASS } from "./styles";
import type { FieldName, FormCopy } from "./types";
import type { ContactFormState } from "./use-contact-form";
import { errorText } from "./validate";

interface FieldProps {
  id: string;
  label: string;
  optional?: string;
  hint?: string;
  error?: string;
  children: (aria: {
    "aria-invalid": boolean;
    "aria-describedby": string | undefined;
  }) => ReactNode;
}

/** Un champ : son `label`, une aide éventuelle, le contrôle, l'erreur dessous. */
function Field({ id, label, optional, hint, error, children }: FieldProps) {
  const describedBy =
    [hint ? `${id}-hint` : "", error ? `${id}-error` : ""]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <div>
      <label htmlFor={id} className={LABEL_CLASS}>
        {label}
        {optional ? (
          <span className="font-normal text-ink-soft"> ({optional})</span>
        ) : null}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="mt-1 text-base text-ink-soft">
          {hint}
        </p>
      ) : null}
      {children({ "aria-invalid": Boolean(error), "aria-describedby": describedBy })}
      {error ? (
        <p id={`${id}-error`} className={ERROR_CLASS}>
          {error}
        </p>
      ) : null}
    </div>
  );
}

/**
 * Compteur discret sous le texte libre : un texte collé au-delà de la limite
 * est coupé par `maxLength`, le compteur le montre. Les lecteurs d'écran
 * l'entendent seulement quand la limite est atteinte (`aria-live`).
 */
function MessageCounter({ copy, length }: { copy: FormCopy; length: number }) {
  const format = new Intl.NumberFormat(copy.locale === "fr" ? "fr-FR" : "en-GB");
  const max = format.format(LIMITS.message);
  const atLimit = length >= LIMITS.message;

  return (
    <div className="-mt-4">
      <p
        aria-hidden="true"
        className={`text-right text-base tabular-nums ${atLimit ? "font-semibold text-ink" : "text-ink-soft"}`}
      >
        {format.format(length)} / {max}
      </p>
      <p aria-live="polite" className="sr-only">
        {atLimit ? copy.labels.messageLimit.replace("{max}", max) : ""}
      </p>
    </div>
  );
}

interface ContactFieldsProps {
  copy: FormCopy;
  form: ContactFormState;
  /** Le mail est obligatoire pour un rendez-vous, facultatif pour une demande. */
  emailRequired: boolean;
}

/**
 * Champs communs à tous les formulaires : offre, prénom, nom, téléphone avec
 * indicatif, mail, texte libre, et le champ piège.
 */
export function ContactFields({ copy, form, emailRequired }: ContactFieldsProps) {
  const { idPrefix, values, errors, setField, blurField } = form;
  const { labels } = copy;
  const id = (name: string) => `${idPrefix}-${name}`;
  const error = (name: FieldName) =>
    errors[name] ? errorText(copy, name, errors[name]) : undefined;

  return (
    <div className="space-y-6">
      {/* Piège à robots : hors écran, hors tabulation, ignoré des lecteurs d'écran. */}
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label htmlFor={id("site")}>{labels.honeypot}</label>
        <input
          ref={form.honeypotRef}
          id={id("site")}
          type="text"
          name={HONEYPOT_FIELD}
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>

      <div>
        <label htmlFor={id("offer")} className={LABEL_CLASS}>
          {labels.offer}
          <span className="font-normal text-ink-soft"> ({labels.optional})</span>
        </label>
        {/* `appearance-none` : sans lui, Safari ignore la hauteur d'un `<select>`. La flèche est dessinée à part. */}
        <div className="relative mt-2">
          <select
            id={id("offer")}
            name="offer"
            value={values.offer}
            onChange={(event) => setField("offer", event.target.value)}
            className={`${FIELD_CLASS} cursor-pointer appearance-none pr-12`}
          >
            <option value="">{labels.offerNone}</option>
            {copy.offers.map((offer) => (
              <option key={offer.id} value={offer.id}>
                {offer.label}
              </option>
            ))}
          </select>
          <svg
            viewBox="0 0 12 8"
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-1/2 h-2 w-3 -translate-y-1/2 text-ink"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M1.5 1.5 6 6l4.5-4.5" />
          </svg>
        </div>
      </div>

      <div className="grid gap-6 min-[30rem]:grid-cols-2">
        {(["firstName", "lastName"] as const).map((name) => (
          <Field key={name} id={id(name)} label={labels[name]} error={error(name)}>
            {(aria) => (
              <input
                {...aria}
                id={id(name)}
                name={name}
                type="text"
                required
                maxLength={LIMITS.name}
                autoComplete={name === "firstName" ? "given-name" : "family-name"}
                value={values[name]}
                onChange={(event) => setField(name, event.target.value)}
                onBlur={() => blurField(name, emailRequired)}
                className={`${FIELD_CLASS} mt-2`}
              />
            )}
          </Field>
        ))}
      </div>

      <Field
        id={id("phone")}
        label={labels.phone}
        hint={labels.phoneHint}
        error={error("phone")}
      >
        {(aria) => (
          <PhoneField
            locale={copy.locale}
            id={id("phone")}
            value={values.phone}
            onChange={(value) => setField("phone", value)}
            onCountryChange={(country) => setField("phoneCountry", country)}
            onBlur={() => blurField("phone", emailRequired)}
            onRejectChars={form.rejectPhoneChars}
            invalid={aria["aria-invalid"]}
            describedBy={aria["aria-describedby"]}
            countryLabel={labels.phoneCountry}
          />
        )}
      </Field>
      {/* Lettres effacées à la frappe : annoncé tout de suite aux lecteurs d'écran. */}
      <p aria-live="assertive" className="sr-only">
        {errors.phone === "digits" ? error("phone") : ""}
      </p>

      <Field
        id={id("email")}
        label={labels.email}
        optional={emailRequired ? undefined : labels.optional}
        error={error("email")}
      >
        {(aria) => (
          <input
            {...aria}
            id={id("email")}
            name="email"
            type="email"
            inputMode="email"
            required={emailRequired}
            maxLength={LIMITS.email}
            autoComplete="email"
            autoCapitalize="none"
            spellCheck={false}
            value={values.email}
            onChange={(event) => setField("email", event.target.value)}
            onBlur={() => blurField("email", emailRequired)}
            className={`${FIELD_CLASS} mt-2`}
          />
        )}
      </Field>

      <Field
        id={id("message")}
        label={labels.message}
        optional={labels.optional}
        error={error("message")}
      >
        {(aria) => (
          <textarea
            {...aria}
            id={id("message")}
            name="message"
            rows={4}
            maxLength={LIMITS.message}
            placeholder={labels.messagePlaceholder}
            value={values.message}
            onChange={(event) => setField("message", event.target.value)}
            onBlur={() => blurField("message", emailRequired)}
            className={`${FIELD_CLASS} mt-2 resize-y`}
          />
        )}
      </Field>
      <MessageCounter copy={copy} length={values.message.length} />
    </div>
  );
}
