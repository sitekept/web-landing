"use client";

import { useEffect, useRef, useState } from "react";
import type { DeviceQuality } from "@/components/scene/devices";
import { startLabo, type LaboOptions, type Reglages } from "./labo-engine";
import { VUES, estVue, type NomVue } from "./vues";

const MARINE = "#13234d";

function readParams() {
  const params = new URLSearchParams(window.location.search);
  const nombre = (nom: string) => Number(params.get(nom)) || 0;
  const ratio = (nom: string) => Math.min(Math.max(nombre(nom), 0), 1);
  const vue = params.get("vue");
  const asked = params.get("quality");
  const petit = window.matchMedia("(pointer: coarse), (max-width: 767px)").matches;
  const liste = (nom: string) => params.get(nom)?.split(",").filter(Boolean);
  const fond = params.get("fond");
  const reglages: Reglages = {
    vue: estVue(vue) ? vue : "duo",
    azimut: nombre("az"),
    hauteur: nombre("el"),
    tour: nombre("tour"),
    glow: ratio("glow"),
    mix: ratio("mix"),
  };
  const options: LaboOptions = {
    quality: (asked === "low" || asked === "high" ? asked : petit ? "low" : "high") as DeviceQuality,
    fond: fond && /^[0-9a-f]{6}$/i.test(fond) ? `#${fond}` : MARINE,
    aces: params.get("tone") === "aces",
    mire: params.get("mire") === "1",
    ecrans: { ordinateur: liste("ecran"), telephone: liste("ecrantel") },
  };
  return { reglages, options, controls: params.get("ui") !== "0" };
}

export default function Labo() {
  const host = useRef<HTMLDivElement>(null);
  const engine = useRef<Awaited<ReturnType<typeof startLabo>> | null>(null);
  const [initial] = useState(readParams);
  const [quality, setQuality] = useState(initial.options.quality);
  const [reglages, setReglages] = useState(initial.reglages);
  const [failed, setFailed] = useState(false);
  const latest = useRef(reglages);

  useEffect(() => {
    latest.current = reglages;
    engine.current?.regle(reglages);
  }, [reglages]);

  useEffect(() => {
    if (!host.current) return;
    const arret = new AbortController();
    setFailed(false);
    startLabo(host.current, { ...initial.options, quality }, latest.current, arret.signal)
      .then((moteur) => {
        if (arret.signal.aborted) moteur.stop();
        else engine.current = moteur;
      })
      .catch(() => {
        if (!arret.signal.aborted) setFailed(true);
      });
    return () => {
      arret.abort();
      engine.current?.stop();
      engine.current = null;
    };
  }, [quality, initial]);

  const curseur = (
    label: string,
    cle: "azimut" | "tour" | "glow" | "mix",
    min: number,
    max: number,
    step: number
  ) => (
    <label className="flex min-h-11 items-center gap-2">
      {label}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={reglages[cle]}
        onChange={(event) =>
          setReglages({ ...reglages, [cle]: Number(event.target.value) })
        }
        className="w-28"
      />
    </label>
  );

  return (
    <div className="absolute inset-0" style={{ background: initial.options.fond }}>
      <div ref={host} className="absolute inset-0" />
      {failed && (
        <p className="absolute inset-x-0 top-1/2 px-6 text-center text-white">
          Impossible d&apos;afficher la 3D (WebGL ou modèle indisponible).
        </p>
      )}
      {initial.controls && (
        <div className="absolute inset-x-4 bottom-4 mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-6 gap-y-2 rounded-2xl bg-black/55 px-5 py-3 text-base text-white">
          <label className="flex min-h-11 items-center gap-2">
            Vue
            <select
              value={reglages.vue}
              onChange={(event) =>
                setReglages({
                  ...reglages,
                  vue: event.target.value as NomVue,
                  azimut: 0,
                  hauteur: 0,
                  tour: 0,
                })
              }
              className="min-h-11 rounded-lg bg-white px-3 text-night"
            >
              {Object.keys(VUES).map((nom) => (
                <option key={nom}>{nom}</option>
              ))}
            </select>
          </label>
          {curseur("Caméra", "azimut", -180, 180, 1)}
          {curseur("Tour", "tour", -180, 180, 1)}
          {curseur("Liseré", "glow", 0, 1, 0.01)}
          {curseur("Fondu", "mix", 0, 1, 0.01)}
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
