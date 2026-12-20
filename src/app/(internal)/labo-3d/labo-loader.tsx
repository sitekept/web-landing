"use client";

import dynamic from "next/dynamic";

/** `three` reste dans un fichier à part, chargé par cette page seulement. */
const Labo = dynamic(() => import("./labo"), { ssr: false });

export function LaboLoader() {
  return <Labo />;
}
