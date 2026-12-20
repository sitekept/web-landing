"use client";

import { useRef, useState, type FormEvent } from "react";
import { ContactFields } from "@/features/contact-form/contact-fields";
import {
  FormAlert,
  PrivacyNote,
  SubmitButton,
  type FormProblem,
} from "@/features/contact-form/form-parts";
import { buildBody, postForm, trackLead } from "@/features/contact-form/post-form";
import { reveal } from "@/features/contact-form/reveal";
import type { FormCopy } from "@/features/contact-form/types";
import type { ContactFormState } from "@/features/contact-form/use-contact-form";
import { errorText } from "@/features/contact-form/validate";
import type { BookingResult } from "./booking-confirmation";
import { SlotPicker } from "./slot-picker";
import { PARIS, formatDay, formatTime } from "./time";
import type { BookingCopy, SlotsData } from "./types";

interface BookingFormProps {
  copy: FormCopy;
  booking: BookingCopy;
  form: ContactFormState;
  cta: string;
  data: SlotsData;
  zone: string;
  /** Recharge les créneaux après un créneau pris entre-temps. */
  onReload: () => Promise<unknown>;
  onDone: (result: BookingResult) => void;
}

/**
 * Rendez-vous sur un seul écran : le jour, l'horaire, les coordonnées, puis la
 * validation. Les champs sont tenus par le parent : ils restent remplis quand
 * les créneaux sont rechargés.
 */
export function BookingForm({
  copy,
  booking,
  form,
  cta,
  data,
  zone,
  onReload,
  onDone,
}: BookingFormProps) {
  const { locale } = copy;
  const [dayKey, setDayKey] = useState(data.days[0].key);
  const [chosen, setChosen] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [problem, setProblem] = useState<FormProblem>(null);
  const [taken, setTaken] = useState(false);
  const busy = useRef(false);
  const takenAlert = useRef<HTMLParagraphElement>(null);

  // Après un rechargement, le jour ou l'horaire choisi peut avoir disparu.
  const day = data.days.find(({ key }) => key === dayKey) ?? data.days[0];
  const slot = chosen && day.slots.includes(chosen) ? chosen : null;
  const slotId = `${form.idPrefix}-startsAt`;
  const hasErrors = Object.keys(form.errors).length > 0;

  const releaseSlot = async () => {
    form.renewKey();
    setChosen(null);
    setTaken(true);
    await onReload();
    reveal(takenAlert.current);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Verrou immédiat : un double clic part avant que React ait rendu « en cours ».
    if (busy.current) return;
    if (!form.validate(true, slot ? {} : { startsAt: "required" }) || !slot) {
      setProblem("fields");
      return;
    }

    busy.current = true;
    setPending(true);
    setProblem(null);
    setTaken(false);
    const result = await postForm(
      "/api/site/appointments",
      buildBody(
        form.values,
        {
          locale,
          cta,
          idempotencyKey: form.getKey(),
          honeypot: form.honeypotRef.current?.value ?? "",
        },
        { startsAt: slot, timezone: zone }
      )
    );

    if (result.kind === "ok") {
      trackLead(result.data.booked === false ? "demande_rappel" : "rendez_vous");
      onDone({
        booked: result.data.booked !== false,
        startsAt: typeof result.data.startsAt === "string" ? result.data.startsAt : slot,
        email: form.values.email.trim(),
      });
    } else if (result.kind === "conflict" || (result.kind === "invalid" && result.fields.startsAt)) {
      await releaseSlot();
    } else if (result.kind === "invalid") {
      form.setErrors(result.fields);
      setProblem("fields");
    } else {
      setProblem(result.kind === "rate" ? "rate" : "error");
    }
    busy.current = false;
    setPending(false);
  };

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="relative grid gap-x-16 gap-y-14 lg:grid-cols-2 xl:gap-x-24"
    >
      <div>
        {taken ? (
          <p
            ref={takenAlert}
            tabIndex={-1}
            role="alert"
            className="mb-8 rounded-inset bg-red-700 px-5 py-4 font-semibold text-white outline-none"
          >
            {booking.slotTaken}
          </p>
        ) : null}
        <SlotPicker
          copy={booking}
          locale={locale}
          days={data.days}
          slotMinutes={data.slotMinutes}
          zone={zone}
          day={day}
          onDayChange={(key) => {
            setDayKey(key);
            setChosen(null);
          }}
          slot={slot}
          onSlotChange={(value) => {
            setChosen(value);
            setTaken(false);
            form.clearError("startsAt");
          }}
          slotId={slotId}
          error={
            form.errors.startsAt
              ? errorText(copy, "startsAt", form.errors.startsAt)
              : undefined
          }
        />
      </div>

      <div>
        <h2 className="text-title-sm">{booking.detailsTitle}</h2>
        <div className="mt-6 space-y-6">
          <ContactFields copy={copy} form={form} emailRequired />
          <p aria-live="polite" className="rounded-inset bg-white px-5 py-4">
            {slot ? (
              <>
                <strong>
                  {booking.selected
                    .replace("{date}", formatDay(slot, zone, locale))
                    .replace("{time}", formatTime(slot, zone, locale))}
                </strong>
                {zone === PARIS
                  ? null
                  : `, ${booking.parisTime.replace("{time}", formatTime(slot, PARIS, locale))}`}
              </>
            ) : (
              <span className="text-ink-soft">{booking.noneSelected}</span>
            )}
          </p>
          <FormAlert copy={copy} problem={problem === "fields" && !hasErrors ? null : problem} />
          <SubmitButton
            pending={pending}
            label={booking.submit}
            pendingLabel={booking.submitting}
          />
          <PrivacyNote copy={copy} />
        </div>
      </div>
    </form>
  );
}
