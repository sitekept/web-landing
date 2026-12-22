import { BOOKING } from "../content";

export interface SlotDay {
  label: string;
  times: readonly string[];
}

const { times, holidays } = BOOKING.slot;

/** « Jeudi 1er octobre » : `Intl` écrit « 1 », l'usage veut « 1er ». */
function nameOf(date: Date) {
  const weekday = date.toLocaleDateString("fr-FR", { weekday: "long" });
  const month = date.toLocaleDateString("fr-FR", { month: "long" });
  const day = date.getDate() === 1 ? "1er" : date.getDate();
  return `${weekday[0].toUpperCase()}${weekday.slice(1)} ${day}\u00a0${month}`;
}

/** Les prochains jours où le cabinet est ouvert, à partir de demain. */
export function nextOpenDays(count: number, today = new Date()): SlotDay[] {
  const days: SlotDay[] = [];
  for (let offset = 1; days.length < count; offset += 1) {
    // Midi : un changement d'heure ne fait pas glisser la date.
    const date = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() + offset,
      12
    );
    const key = `${date.getMonth() + 1}-${date.getDate()}`;
    const open = times[date.getDay()];
    if (open.length === 0 || holidays.some((holiday) => holiday === key))
      continue;
    days.push({ label: nameOf(date), times: open });
  }
  return days;
}
