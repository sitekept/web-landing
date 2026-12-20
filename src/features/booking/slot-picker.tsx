"use client";

import { Globe } from "lucide-react";
import { ERROR_CLASS } from "@/features/contact-form/styles";
import type { SiteLocale } from "@/i18n/locale";
import { PARIS, dayParts, formatDay, formatTime, zoneLabel } from "./time";
import type { BookingCopy, SlotDay } from "./types";

/**
 * Case d'un bouton radio habillé en bouton : le vrai `<input>` est là, masqué,
 * et garde le clavier (flèches, espace) ; la case porte son contour de focus.
 */
const CHOICE =
  "flex cursor-pointer flex-col items-center justify-center rounded-inset border-2 border-ink/55 bg-white px-2 text-center font-bold peer-checked:border-electric peer-checked:bg-electric peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-electric motion-safe:transition-colors";

interface SlotPickerProps {
  copy: BookingCopy;
  locale: SiteLocale;
  days: SlotDay[];
  slotMinutes: number;
  zone: string;
  day: SlotDay;
  onDayChange: (key: string) => void;
  slot: string | null;
  onSlotChange: (slot: string) => void;
  /** `id` du premier horaire : c'est lui qui reçoit le focus en cas d'oubli. */
  slotId: string;
  error?: string;
}

/** Le jour, puis l'horaire, dans le fuseau du visiteur. */
export function SlotPicker({
  copy,
  locale,
  days,
  slotMinutes,
  zone,
  day,
  onDayChange,
  slot,
  onSlotChange,
  slotId,
  error,
}: SlotPickerProps) {
  const abroad = zone !== PARIS;
  const zoneText = (abroad ? copy.zoneWarning : copy.zoneNote).replace(
    "{zone}",
    zoneLabel(zone, locale, new Date(day.slots[0]))
  );

  return (
    <div className="space-y-10">
      <fieldset>
        <legend className="w-full">
          <h2 className="text-title-sm">{copy.dayLegend}</h2>
        </legend>
        <div className="mt-5 grid grid-cols-3 gap-2 min-[26rem]:grid-cols-4 sm:grid-cols-5">
          {days.map(({ key, slots }) => {
            const parts = dayParts(slots[0], zone, locale);
            return (
              <label key={key} className="relative">
                <input
                  type="radio"
                  name="booking-day"
                  value={key}
                  checked={key === day.key}
                  onChange={() => onDayChange(key)}
                  className="peer sr-only"
                />
                <span className={`${CHOICE} min-h-20 py-2 leading-tight`}>
                  <span className="sr-only">{formatDay(slots[0], zone, locale)}</span>
                  <span aria-hidden="true" className="text-base font-semibold">
                    {parts.weekday}
                  </span>
                  <span aria-hidden="true" className="text-2xl font-extrabold">
                    {parts.day}
                  </span>
                  <span aria-hidden="true" className="text-base font-semibold">
                    {parts.month}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <fieldset
        role="radiogroup"
        aria-required="true"
        aria-invalid={Boolean(error)}
        aria-describedby={`${slotId}-zone${error ? ` ${slotId}-error` : ""}`}
      >
        <legend className="w-full">
          <h2 className="text-title-sm">{copy.timeLegend}</h2>
        </legend>
        <p className="mt-2 font-semibold first-letter:uppercase">
          {formatDay(day.slots[0], zone, locale)}
          {slotMinutes > 0 ? (
            <span className="font-normal text-ink-soft">
              {" · "}
              {copy.duration.replace("{minutes}", String(slotMinutes))}
            </span>
          ) : null}
        </p>
        <p
          id={`${slotId}-zone`}
          className={
            abroad
              ? "mt-4 flex gap-3 rounded-inset bg-ice-deep px-4 py-3 font-semibold"
              : "mt-1 text-base text-ink-soft"
          }
        >
          {abroad ? <Globe aria-hidden="true" className="mt-0.5 size-6 shrink-0" /> : null}
          <span>{zoneText}</span>
        </p>
        <div className="mt-5 grid grid-cols-3 gap-2 min-[26rem]:grid-cols-4">
          {day.slots.map((value, index) => (
            <label key={value} className="relative">
              <input
                id={index === 0 ? slotId : undefined}
                type="radio"
                name="booking-slot"
                value={value}
                checked={value === slot}
                onChange={() => onSlotChange(value)}
                className="peer sr-only"
              />
              <span className={`${CHOICE} min-h-13 text-lg tabular-nums`}>
                {formatTime(value, zone, locale)}
              </span>
            </label>
          ))}
        </div>
        {error ? (
          <p id={`${slotId}-error`} className={ERROR_CLASS}>
            {error}
          </p>
        ) : null}
      </fieldset>
    </div>
  );
}
