"use client";

import { useEffect, useState } from "react";
import { LeadForm, useContactForm } from "@/features/contact-form";
import type { FormCopy } from "@/features/contact-form/types";
import { BookingConfirmation, type BookingResult } from "./booking-confirmation";
import { BookingForm } from "./booking-form";
import type { BookingCopy } from "./types";
import { useSlots } from "./use-slots";

const PAGE_CTA = "page-reserver-un-appel";
const CTA_PATTERN = /^[a-z0-9][a-z0-9-]{0,79}$/i;

interface BookingPanelProps {
  copy: FormCopy;
  booking: BookingCopy;
}

/** Forme de la page pendant le chargement des créneaux. */
function Skeleton({ label }: { label: string }) {
  const bar = "rounded-md bg-night-high motion-safe:animate-pulse";

  return (
    // `data-loading` : le bouton WhatsApp rond ne s'installe pas là où des créneaux arrivent.
    <div
      role="status"
      data-loading
      className="grid gap-x-16 gap-y-14 lg:grid-cols-2 xl:gap-x-24"
    >
      <span className="sr-only">{label}</span>
      <div aria-hidden="true" className="space-y-5">
        <div className={`${bar} h-9 w-64 max-w-full`} />
        <div className="grid grid-cols-3 gap-2 min-[26rem]:grid-cols-4 sm:grid-cols-5">
          {Array.from({ length: 10 }, (_, index) => (
            <div key={index} className={`${bar} h-20`} />
          ))}
        </div>
      </div>
      <div aria-hidden="true" className="space-y-6">
        <div className={`${bar} h-9 w-56 max-w-full`} />
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className={`${bar} h-14`} />
        ))}
      </div>
    </div>
  );
}

/**
 * Cœur de la page « Réserver un appel ». Les créneaux sont demandés au site
 * après l'affichage : la page reste statique. Sans créneau à proposer (CRM non
 * configuré, en panne, ou agenda plein), le même écran montre le formulaire de
 * demande de rappel, sans message d'erreur technique.
 *
 * L'offre et le bouton d'origine sont lus dans l'adresse (`?offre=…&origine=…`),
 * là où les pose le lien d'un bouton d'offre suivi sans JavaScript.
 */
export function BookingPanel({ copy, booking }: BookingPanelProps) {
  const { state, reload } = useSlots();
  const [origin, setOrigin] = useState({ offer: "", cta: PAGE_CTA });
  const [result, setResult] = useState<BookingResult | null>(null);
  const form = useContactForm("booking", origin.offer);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const offer = params.get("offre") ?? "";
    const cta = params.get("origine") ?? "";

    setOrigin({
      offer: copy.offers.some(({ id }) => id === offer) ? offer : "",
      cta: CTA_PATTERN.test(cta) ? cta : PAGE_CTA,
    });
  }, [copy.offers]);

  if (result) {
    return (
      <BookingConfirmation copy={booking} locale={copy.locale} result={result} />
    );
  }

  if (state.status === "loading") return <Skeleton label={booking.loading} />;

  if (state.status === "ready") {
    return (
      <BookingForm
        copy={copy}
        booking={booking}
        form={form}
        cta={origin.cta}
        data={state.data}
        onReload={reload}
        onDone={setResult}
      />
    );
  }

  return (
    // `data-booking-callback` : le chapeau de la page passe à celui du rappel (`site.css`).
    <section data-booking-callback aria-labelledby="rappel-titre" className="max-w-2xl">
      <h2 id="rappel-titre" className="text-title-sm">
        {booking.callbackTitle}
      </h2>
      <p className="mt-3 text-mist">
        {state.status === "empty" ? booking.emptyLead : booking.callbackLead}
      </p>
      <div className="mt-8">
        <LeadForm copy={copy} form={form} cta={origin.cta} />
      </div>
    </section>
  );
}
