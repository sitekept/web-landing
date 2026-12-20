"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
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

/** Confirmation affichée à la place du formulaire, sans changer de page. */
export function BookingConfirmation({ copy, locale, zone, result }: BookingConfirmationProps) {
  const block = useRef<HTMLDivElement>(null);
  const { booked, startsAt, email } = result;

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
