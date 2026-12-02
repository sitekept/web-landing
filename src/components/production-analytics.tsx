"use client";

import { useEffect, useState } from "react";
import { GoogleAnalytics } from "@next/third-parties/google";

/**
 * Seul hôte dont les visites sont envoyées à GA4. Les previews Vercel
 * (*.vercel.app) et localhost chargent le même code mais faussaient les
 * statistiques : un tiers des sessions de novembre 2026 venaient d'eux.
 */
const PRODUCTION_HOSTNAME = "www.sitekept.com";

/** Charge GA4 uniquement quand la page est servie depuis le domaine de production. */
export function ProductionAnalytics({ gaId }: { gaId: string }) {
  const [isProduction, setIsProduction] = useState(false);

  useEffect(() => {
    setIsProduction(window.location.hostname === PRODUCTION_HOSTNAME);
  }, []);

  return isProduction ? <GoogleAnalytics gaId={gaId} /> : null;
}
