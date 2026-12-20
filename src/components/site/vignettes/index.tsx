import type { CSSProperties, ReactNode } from "react";

/**
 * Vignettes des quatre métiers. Formes pleines, couleurs du logo, un seul geste
 * chacune (classe `vignette-move`, voir `src/styles/site.css`). Décoratives :
 * le texte du panneau dit déjà tout.
 */
const NIGHT = "var(--color-night)";
const ELECTRIC = "var(--color-electric)";
const GRAPE = "var(--color-grape)";
const SKY = "var(--color-sky)";
const ICE = "var(--color-ice)";

function Vignette({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 400 280"
      aria-hidden="true"
      className="block h-auto w-full overflow-visible"
      fill="none"
    >
      {children}
    </svg>
  );
}

const move = (name: string, origin?: string) =>
  ({
    className: "vignette-move",
    style: {
      "--vignette": name,
      ...(origin ? { "--vignette-origin": origin } : {}),
    } as CSSProperties,
  }) as const;

/** Un tableau de suivi : la fiche passe à l'étape suivante. */
export function CrmVignette() {
  return (
    <Vignette>
      {[0, 1, 2].map((column) => (
        <g key={column} transform={`translate(${14 + column * 126} 16)`}>
          <rect width="116" height="248" rx="22" fill={NIGHT} />
          <rect x="16" y="18" width={[52, 68, 44][column]} height="12" rx="6" fill={SKY} />
        </g>
      ))}
      {[
        [26, 62, ICE],
        [26, 126, ICE],
        [26, 190, ICE],
        [152, 62, ICE],
        [278, 62, ICE],
      ].map(([x, y, fill]) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <rect width="92" height="54" rx="14" fill={fill as string} />
          <rect x="12" y="14" width="46" height="9" rx="4.5" fill={ELECTRIC} />
          <rect x="12" y="31" width="64" height="9" rx="4.5" fill="var(--color-ice-line)" />
        </g>
      ))}
      <g transform="translate(278 126)">
        <g {...move("vignette-card")}>
          <rect width="92" height="54" rx="14" fill={GRAPE} />
          <rect x="12" y="14" width="40" height="9" rx="4.5" fill="white" />
          <path
            d="M60 33l8 8 14-17"
            stroke="white"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </g>
    </Vignette>
  );
}

/** Une question, une réponse rédigée. */
export function AiVignette() {
  return (
    <Vignette>
      <path
        d="M22 40c0-13 11-24 24-24h196c13 0 24 11 24 24v46c0 13-11 24-24 24H78l-34 26v-26c-12 0-22-11-22-24z"
        fill={ICE}
      />
      <rect x="48" y="42" width="150" height="13" rx="6.5" fill={ELECTRIC} />
      <rect x="48" y="69" width="104" height="13" rx="6.5" fill="var(--color-ice-line)" />
      <g {...move("vignette-pop", "100% 100%")}>
        <path
          d="M136 148c0-13 11-24 24-24h194c13 0 24 11 24 24v74c0 13-11 24-22 24v26l-34-26H160c-13 0-24-11-24-24z"
          fill={NIGHT}
        />
        <path
          d="M186 152c3 18 10 25 28 28-18 3-25 10-28 28-3-18-10-25-28-28 18-3 25-10 28-28z"
          fill={SKY}
        />
        <rect x="230" y="152" width="120" height="13" rx="6.5" fill="white" />
        <rect x="230" y="178" width="120" height="13" rx="6.5" fill="white" />
        <rect x="230" y="204" width="72" height="13" rx="6.5" fill={GRAPE} />
      </g>
    </Vignette>
  );
}

/** Une annonce, et ce qu'elle rapporte. */
export function AdsVignette() {
  return (
    <Vignette>
      <rect x="20" y="16" width="176" height="248" rx="26" fill={ICE} />
      <circle cx="50" cy="46" r="12" fill={GRAPE} />
      <rect x="72" y="40" width="72" height="12" rx="6" fill="var(--color-ice-line)" />
      <rect x="36" y="72" width="144" height="116" rx="16" fill={ELECTRIC} />
      <path d="M92 104l42 26-42 26z" fill="white" stroke="white" strokeWidth="10" strokeLinejoin="round" />
      <rect x="36" y="206" width="144" height="38" rx="19" fill={NIGHT} />
      {[
        [228, 70, ELECTRIC],
        [282, 116, GRAPE],
        [336, 182, NIGHT],
      ].map(([x, height, fill]) => (
        <rect
          key={x}
          x={x}
          y={264 - Number(height)}
          width="40"
          height={height}
          rx="14"
          fill={fill as string}
          {...move("vignette-grow", "50% 100%")}
        />
      ))}
    </Vignette>
  );
}

/** Un site, et l'application qui va avec. */
export function SitesVignette() {
  return (
    <Vignette>
      <rect x="14" y="20" width="300" height="216" rx="24" fill={NIGHT} />
      <circle cx="42" cy="44" r="7" fill={ELECTRIC} />
      <circle cx="64" cy="44" r="7" fill={GRAPE} />
      <circle cx="86" cy="44" r="7" fill={SKY} />
      <rect x="28" y="66" width="272" height="156" rx="14" fill={ICE} />
      <rect x="48" y="88" width="134" height="20" rx="10" fill={NIGHT} />
      <rect x="48" y="118" width="96" height="20" rx="10" fill={NIGHT} />
      <rect x="48" y="156" width="78" height="28" rx="14" fill={ELECTRIC} />
      <g {...move("vignette-slide")}>
        <rect x="262" y="76" width="118" height="196" rx="26" fill={GRAPE} />
        <rect x="274" y="92" width="94" height="164" rx="16" fill="white" />
        <rect x="286" y="106" width="70" height="54" rx="12" fill={SKY} />
        <rect x="286" y="172" width="70" height="12" rx="6" fill="var(--color-ice-line)" />
        <rect x="286" y="192" width="46" height="12" rx="6" fill="var(--color-ice-line)" />
        <rect x="286" y="218" width="70" height="26" rx="13" fill={NIGHT} />
      </g>
    </Vignette>
  );
}

export type VignetteId = "crm" | "ia" | "pubs" | "sites";

/** Un dessin par métier de l'agence, aux mêmes noms que dans les contenus. */
export const VIGNETTES: Record<VignetteId, () => ReactNode> = {
  crm: CrmVignette,
  ia: AiVignette,
  pubs: AdsVignette,
  sites: SitesVignette,
};

/** Fond d'un dessin affiché seul : chaque tracé doit s'y détacher. */
export const VIGNETTE_BACKGROUNDS: Record<VignetteId, string> = {
  crm: "bg-grape",
  ia: "bg-grape",
  pubs: "bg-sky",
  sites: "bg-sky",
};
