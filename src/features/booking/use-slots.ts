"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { getVisitorZone, groupByLocalDay } from "./time";
import type { SlotsData } from "./types";

/** Un peu plus que le délai du serveur (8 s) : au-delà, on passe au repli. */
const CLIENT_TIMEOUT_MS = 12000;

export type SlotsState =
  | { status: "loading" }
  /** Créneaux affichables. */
  | { status: "ready"; data: SlotsData }
  /** Le CRM répond, mais aucun créneau n'est libre. */
  | { status: "empty" }
  /** CRM non configuré, en panne ou trop lent : formulaire de rappel. */
  | { status: "unavailable" };

async function loadSlots(zone: string): Promise<SlotsState> {
  try {
    const response = await fetch("/api/site/slots", {
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(CLIENT_TIMEOUT_MS),
    });
    const json: unknown = await response.json();
    const data = json as {
      available?: boolean;
      slotMinutes?: number;
      days?: { slots?: unknown }[];
    };

    if (!response.ok || data.available !== true || !Array.isArray(data.days)) {
      return { status: "unavailable" };
    }

    const slots = data.days
      .flatMap((day) => (Array.isArray(day.slots) ? day.slots : []))
      .filter((slot): slot is string => typeof slot === "string");
    const days = groupByLocalDay(slots, zone);

    return days.length > 0
      ? { status: "ready", data: { days, slotMinutes: Number(data.slotMinutes) || 0 } }
      : { status: "empty" };
  } catch {
    return { status: "unavailable" };
  }
}

/**
 * Créneaux libres, demandés au site (`/api/site/slots`) une fois la page
 * affichée : la page reste statique, et le fuseau est celui du navigateur.
 */
export function useSlots() {
  const [state, setState] = useState<SlotsState>({ status: "loading" });
  const [zone, setZone] = useState("");
  const latest = useRef(0);

  const reload = useCallback(async () => {
    const request = (latest.current += 1);
    const visitorZone = getVisitorZone();
    const next = await loadSlots(visitorZone);
    if (request !== latest.current) return next;
    setZone(visitorZone);
    setState(next);
    return next;
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { state, zone, reload };
}
