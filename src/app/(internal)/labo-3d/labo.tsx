"use client";

import { useEffect, useRef, useState } from "react";
import { MARINE, type SphereQuality } from "@/components/scene/sphere";
import { startLabo } from "./labo-engine";

/** Image montrée à qui demande moins d'animations. */
const STILL_TIME = 2;

function readParams() {
  const params = new URLSearchParams(window.location.search);
  const ratio = (name: string) =>
    Math.min(Math.max(Number(params.get(name)) || 0, 0), 1);
  const time = params.get("t");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const asked = params.get("quality");
  const small = window.matchMedia(
    "(pointer: coarse), (max-width: 767px)"
  ).matches;

  return {
    talk: ratio("talk"),
    morph: ratio("morph"),
    quality: (asked === "low" || asked === "high"
      ? asked
      : small
        ? "low"
        : "high") as SphereQuality,
    frozenAt: time !== null ? Number(time) || 0 : reduced ? STILL_TIME : null,
    controls: params.get("ui") !== "0",
  };
}

export default function Labo() {
  const host = useRef<HTMLDivElement>(null);
  const engine = useRef<ReturnType<typeof startLabo> | null>(null);
  const [initial] = useState(readParams);
  const [quality, setQuality] = useState(initial.quality);
  const [talk, setTalk] = useState(initial.talk);
  const [morph, setMorph] = useState(initial.morph);
  const [failed, setFailed] = useState(false);
  const latest = useRef({ talk, morph });

  useEffect(() => {
    latest.current = { talk, morph };
    engine.current?.setTalk(talk);
    engine.current?.setMorph(morph);
  }, [talk, morph]);

  useEffect(() => {
    if (!host.current) return;
    try {
      engine.current = startLabo(host.current, {
        quality,
        frozenAt: initial.frozenAt,
        ...latest.current,
      });
      setFailed(false);
    } catch {
      setFailed(true);
    }
    return () => {
      engine.current?.stop();
      engine.current = null;
    };
  }, [quality, initial]);

  return (
    <div className="absolute inset-0" style={{ background: MARINE.marine }}>
      <div ref={host} className="absolute inset-0" />
      {failed && (
        <p className="absolute inset-x-0 top-1/2 px-6 text-center text-white">
          Ce navigateur ne peut pas afficher la 3D (WebGL indisponible).
        </p>
      )}
      {initial.controls && (
        <div className="absolute inset-x-4 bottom-4 mx-auto flex max-w-2xl flex-wrap items-center justify-center gap-x-6 gap-y-3 rounded-2xl bg-black/45 px-5 py-3 text-base text-white">
          <button
            type="button"
            aria-pressed={talk > 0}
            onClick={() => setTalk(talk > 0 ? 0 : 1)}
            className="min-h-11 rounded-full bg-white px-5 font-semibold text-night"
          >
            {talk > 0 ? "Se taire" : "Parler"}
          </button>
          <label className="flex min-h-11 items-center gap-3">
            Morph
            <input
              type="range"
              min={0}
              max={1}
              step={0.001}
              value={morph}
              onChange={(event) => setMorph(Number(event.target.value))}
              className="w-40"
            />
          </label>
          <button
            type="button"
            onClick={() => setQuality(quality === "high" ? "low" : "high")}
            className="min-h-11 rounded-full border border-white/60 px-5"
          >
            Qualité : {quality === "high" ? "haute" : "légère"}
          </button>
        </div>
      )}
    </div>
  );
}
