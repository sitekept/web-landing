"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { CircleCheck } from "lucide-react";
import { ContactFields } from "./contact-fields";
import { FormAlert, PrivacyNote, SubmitButton, type FormProblem } from "./form-parts";
import { buildBody, postForm, trackLead } from "./post-form";
import { reveal } from "./reveal";
import type { FormCopy } from "./types";
import type { ContactFormState } from "./use-contact-form";

interface LeadFormProps {
  copy: FormCopy;
  form: ContactFormState;
  /** Bouton d'origine de la demande. */
  cta: string;
  onSent?: () => void;
}

/**
 * Formulaire court de demande de rappel : une étape, puis la confirmation à la
 * place du formulaire. Sert dans la fenêtre des boutons d'offre et, sur la page
 * de réservation, quand les créneaux ne sont pas disponibles.
 */
export function LeadForm({ copy, form, cta, onSent }: LeadFormProps) {
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [problem, setProblem] = useState<FormProblem>(null);
  const busy = useRef(false);
  const confirmation = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (sent) reveal(confirmation.current, "start");
  }, [sent]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Verrou immédiat : un double clic part avant que React ait rendu « en cours ».
    if (busy.current) return;
    if (!form.validate(false)) {
      setProblem("fields");
      return;
    }

    busy.current = true;
    setPending(true);
    setProblem(null);
    const result = await postForm(
      "/api/site/leads",
      buildBody(form.values, {
        locale: copy.locale,
        cta,
        idempotencyKey: form.getKey(),
        honeypot: form.honeypotRef.current?.value ?? "",
      })
    );
    busy.current = false;
    setPending(false);

    if (result.kind === "ok") {
      trackLead("demande_rappel");
      setSent(true);
      onSent?.();
    } else if (result.kind === "invalid") {
      form.setErrors(result.fields);
      setProblem("fields");
    } else {
      setProblem(result.kind === "rate" ? "rate" : "error");
    }
  };

  if (sent) {
    return (
      <div
        ref={confirmation}
        tabIndex={-1}
        role="status"
        className="scroll-mt-32 rounded-inset bg-white p-6 outline-none sm:p-8"
      >
        <CircleCheck aria-hidden="true" className="size-12 text-electric" />
        <p className="mt-4 text-title-sm font-extrabold">{copy.lead.successTitle}</p>
        <p className="mt-3 max-w-[46ch]">{copy.lead.successText}</p>
      </div>
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="relative space-y-6">
      <ContactFields copy={copy} form={form} emailRequired={false} />
      <FormAlert
        copy={copy}
        problem={problem === "fields" && Object.keys(form.errors).length === 0 ? null : problem}
      />
      <SubmitButton
        pending={pending}
        label={copy.lead.submit}
        pendingLabel={copy.lead.submitting}
      />
      <PrivacyNote copy={copy} />
    </form>
  );
}
