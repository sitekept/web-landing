"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CircleCheck } from "lucide-react";
import { reveal } from "@/features/contact-form/reveal";
import type { SiteLocale } from "@/i18n/locale";
import { PARIS, formatDay, formatTime, zoneLabel } from "./time";
import type { BookingCopy } from "./types";

export interface BookingResult {
  /** Faux : le CRM n'a pas pu enregistrer le créneau, la demande est partie par mail. */
  booked: boolean;
  startsAt: string;
  email: string;
}

interface BookingConfirmationProps {
  copy: BookingCopy;
  locale: SiteLocale;
  zone: string;
  result: BookingResult;
}

const HOUR_MS = 60 * 60 * 1000;

/**
 * Rappels que le CRM enverra, selon l'écart entre la prise du rendez-vous et
 * l'appel : celui de la veille seulement au-delà de 24 h, celui d'1 h avant
 * seulement s'il reste au moins une heure.
 */
function reminderText(copy: BookingCopy, startsAt: string, bookedAt: number): string | null {
  const lead = Date.parse(startsAt) - bookedAt;
  if (!(lead >= HOUR_MS)) return null;
  return lead > 24 * HOUR_MS ? copy.remindersBoth : copy.remindersHour;
}

/** Confirmation affichée à la place du formulaire, sans changer de page. */
export function BookingConfirmation({ copy, locale, zone, result }: BookingConfirmationProps) {
  const block = useRef<HTMLDivElement>(null);
  const { booked, startsAt, email } = result;
  // Heure de la réservation : la confirmation s'affiche juste après la réponse du CRM.
  const [bookedAt] = useState(() => Date.now());
  const reminders = reminderText(copy, startsAt, bookedAt);

  useEffect(() => {
    reveal(block.current, "start");
  }, []);

  return (
    <div ref={block} tabIndex={-1} role="status" className="max-w-3xl scroll-mt-32 outline-none">
      <CircleCheck aria-hidden="true" className="size-14 text-electric" />
      <h2 className="mt-5 text-title">{booked ? copy.confirmedTitle : copy.pendingTitle}</h2>

      {booked ? (
        <>
          <p className="mt-6 text-title-sm font-extrabold first-letter:uppercase">
            {copy.confirmedWhen
              .replace("{date}", formatDay(startsAt, zone, locale))
              .replace("{time}", formatTime(startsAt, zone, locale))}
          </p>
          <p className="mt-2 text-ink-soft">
            {zoneLabel(zone, locale, new Date(startsAt))}
            {zone === PARIS
              ? null
              : `, ${copy.parisTime.replace("{time}", formatTime(startsAt, PARIS, locale))}`}
          </p>
          <p className="mt-8 max-w-[48ch] text-lead font-bold">{copy.confirmedCall}</p>
          <p className="mt-4 max-w-[52ch] break-words">
            {copy.confirmedMail.replace("{email}", email)}
            {reminders ? ` ${reminders}` : null}
          </p>
        </>
      ) : (
        <p className="mt-6 max-w-[52ch] text-lead">{copy.pendingText}</p>
      )}

      <Link href={copy.workHref} className="btn btn-ice mt-10">
        {copy.workLink}
      </Link>
    </div>
  );
}
