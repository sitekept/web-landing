"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import {
  EMPTY_SNAPSHOT,
  getScrollSnapshot,
  requestScrollMeasure,
  subscribeToScroll,
  type ScrollSnapshot,
} from "./scroll-progress";

/**
 * Progression du défilement, globale (`global`) et par section
 * (`sections["methode"].progress`).
 *
 *   const { global, sections, active } = useScrollProgress();
 *
 * Re-rend le composant à chaque image pendant le défilement : parfait pour un
 * petit composant d'interface. Dans la scène 3D, préférer `getScrollSnapshot()`
 * à l'intérieur de `useFrame`.
 */
export function useScrollProgress(): ScrollSnapshot {
  const pathname = usePathname();
  const snapshot = useSyncExternalStore(
    subscribeToScroll,
    getScrollSnapshot,
    () => EMPTY_SNAPSHOT
  );

  // Navigation interne : le layout (et la scène) reste monté, les sections
  // changent.
  useEffect(() => {
    requestScrollMeasure();
  }, [pathname]);

  return snapshot;
}
