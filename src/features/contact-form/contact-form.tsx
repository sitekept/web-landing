"use client";

import { useFormStatus } from "react-dom";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import type { SiteLocale } from "@/i18n/locale";
import { PhoneField } from "./phone-field";
import { useContactForm } from "./use-contact-form";

interface ContactFormMessages {
  name: string;
  namePlaceholder: string;
  email: string;
  emailPlaceholder: string;
  phone: string;
  phoneInvalid: string;
  project: string;
  projectPlaceholder: string;
  required: string;
  submitting: string;
  submit: string;
  successMessage: string;
  errorMessage: string;
}

/** Champs du site : hauts, pleins, sans ombre. Surcharge les composants `ui/`. */
const fieldClassName =
  "mt-2 h-auto min-h-14 rounded-inset border-2 border-ice-line bg-white px-5 py-3 text-lg text-ink shadow-none placeholder:text-ink-soft md:text-lg";

interface ContactFormProps {
  locale: SiteLocale;
  messages: ContactFormMessages;
}

// useFormStatus ne lit l'état que d'un <form> parent : le bouton doit être un
// composant enfant du formulaire pour voir l'envoi en cours.
function SubmitButton({
  label,
  pendingLabel,
}: {
  label: string;
  pendingLabel: string;
}) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      className="btn btn-lg btn-night w-full disabled:opacity-60 sm:w-auto"
    >
      {pending ? pendingLabel : label}
    </button>
  );
}

export function ContactForm({ locale, messages }: ContactFormProps) {
  const {
    submitStatus,
    errorMessage,
    phone,
    phoneInvalid,
    handlePhoneChange,
    validatePhone,
    handleSubmit,
  } = useContactForm(messages.errorMessage);

  return (
    <form
      id="contact-form"
      action={handleSubmit}
      onSubmit={validatePhone}
      className="space-y-6"
    >
      {/* Piège à robots : invisible pour un visiteur, voir l'action serveur. */}
      <input
        type="text"
        name="site_url"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="absolute -left-[9999px] h-px w-px opacity-0"
      />
      {/* Langue de la page : choisit la langue des erreurs et de l'email
          de confirmation envoyé au prospect. */}
      <input type="hidden" name="locale" value={locale} />

      <div>
        <Label className="text-lg font-bold" htmlFor="name">
          {messages.name} {messages.required}
        </Label>
        <Input
          id="name"
          name="name"
          required
          className={fieldClassName}
          placeholder={messages.namePlaceholder}
        />
      </div>

      <div>
        <Label className="text-lg font-bold" htmlFor="email">
          {messages.email} {messages.required}
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          required
          className={fieldClassName}
          placeholder={messages.emailPlaceholder}
        />
      </div>

      <div>
        <Label className="text-lg font-bold" htmlFor="phone">
          {messages.phone} {messages.required}
        </Label>
        <PhoneField
          locale={locale}
          id="phone"
          name="phone"
          value={phone}
          onChange={handlePhoneChange}
          invalid={phoneInvalid}
          describedBy={phoneInvalid ? "phone-help" : undefined}
        />
        {phoneInvalid && (
          <p id="phone-help" className="mt-2 text-base font-semibold text-red-700">
            {messages.phoneInvalid}
          </p>
        )}
      </div>

      <div>
        <Label className="text-lg font-bold" htmlFor="message">
          {messages.project} {messages.required}
        </Label>
        <Textarea
          id="message"
          name="message"
          required
          className={fieldClassName}
          rows={5}
          placeholder={messages.projectPlaceholder}
        />
      </div>

      {submitStatus === "success" && (
        <p role="status" className="rounded-inset bg-electric p-5 text-white">{messages.successMessage}</p>
      )}

      {submitStatus === "error" && (
        <p role="alert" className="rounded-inset bg-red-700 p-5 text-white">{errorMessage || messages.errorMessage}</p>
      )}

      <SubmitButton
        label={messages.submit}
        pendingLabel={messages.submitting}
      />
    </form>
  );
}
