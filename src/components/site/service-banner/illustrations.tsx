import type { ReactNode } from "react";
import type { ServiceBannerKind } from "@/content/services";
import type { LocalizedText } from "@/i18n/locale";

/**
 * Dessins de secours des bannières : formes pleines, jetons de couleur du site,
 * aucun logo de marque. Chaque dessin porte son texte alternatif (`role="img"`
 * et `aria-label`).
 */
const NIGHT = "var(--color-night)";
const LINE = "var(--color-night-line)";
const ELECTRIC = "var(--color-electric)";
const GRAPE = "var(--color-grape)";
const SKY = "var(--color-sky)";
const ICE = "var(--color-ice)";
const ICE_LINE = "var(--color-ice-line)";
const GOLD = "var(--color-gold)";

export const BANNER_ALT: Record<ServiceBannerKind, LocalizedText> = {
  laptop: {
    fr: "Dessin d'un ordinateur portable ouvert sur la page d'accueil d'un site internet.",
    en: "Drawing of an open laptop showing the home page of a website.",
  },
  panels: {
    fr: "Dessin de trois panneaux d'un tableau de bord : une liste de demandes, un graphique et un agenda.",
    en: "Drawing of three dashboard panels: a list of requests, a chart and a calendar.",
  },
  sphere: {
    fr: "Dessin d'une sphère lumineuse, seule, entourée d'un anneau.",
    en: "Drawing of a single glowing sphere with a ring around it.",
  },
  phone: {
    fr: "Dessin d'un téléphone qui affiche une publication, entouré de pastilles rondes.",
    en: "Drawing of a phone showing a post, surrounded by round badges.",
  },
};

function Frame({ label, children }: { label: string; children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 480 360"
      role="img"
      aria-label={label}
      className="absolute inset-0 size-full"
      fill="none"
    >
      {children}
    </svg>
  );
}

function Laptop({ label }: { label: string }) {
  return (
    <Frame label={label}>
      <circle cx="388" cy="84" r="118" fill={GRAPE} />
      <rect x="84" y="62" width="312" height="208" rx="20" fill={NIGHT} />
      <rect x="98" y="76" width="284" height="180" rx="10" fill={ICE} />
      <circle cx="116" cy="92" r="5" fill={ELECTRIC} />
      <circle cx="132" cy="92" r="5" fill={GRAPE} />
      <circle cx="148" cy="92" r="5" fill={SKY} />
      <rect x="118" y="118" width="148" height="18" rx="9" fill={NIGHT} />
      <rect x="118" y="146" width="104" height="18" rx="9" fill={NIGHT} />
      <rect x="118" y="180" width="124" height="10" rx="5" fill={ICE_LINE} />
      <rect x="118" y="198" width="92" height="10" rx="5" fill={ICE_LINE} />
      <rect x="118" y="222" width="76" height="22" rx="11" fill={GOLD} />
      <rect x="284" y="118" width="80" height="112" rx="12" fill={ELECTRIC} />
      <circle cx="324" cy="158" r="18" fill={SKY} />
      <rect x="298" y="192" width="52" height="10" rx="5" fill="white" />
      <path d="M48 270h384l-22 26a18 18 0 0 1-14 6H84a18 18 0 0 1-14-6z" fill={LINE} />
      <rect x="204" y="278" width="72" height="8" rx="4" fill={SKY} />
    </Frame>
  );
}

function Panels({ label }: { label: string }) {
  return (
    <Frame label={label}>
      <circle cx="92" cy="286" r="110" fill={ELECTRIC} />
      <rect x="52" y="48" width="196" height="264" rx="22" fill={ICE} />
      <rect x="72" y="70" width="88" height="14" rx="7" fill={NIGHT} />
      {[0, 1, 2, 3].map((row) => (
        <g key={row} transform={`translate(72 ${104 + row * 50})`}>
          <rect width="156" height="38" rx="12" fill="white" />
          <circle cx="20" cy="19" r="8" fill={[ELECTRIC, GRAPE, SKY, ELECTRIC][row]} />
          <rect x="38" y="14" width={[84, 62, 96, 70][row]} height="10" rx="5" fill={ICE_LINE} />
        </g>
      ))}
      <rect x="264" y="48" width="164" height="124" rx="22" fill={NIGHT} />
      <rect x="284" y="68" width="64" height="12" rx="6" fill={SKY} />
      {[
        [288, 38, ELECTRIC],
        [322, 58, GRAPE],
        [356, 30, ELECTRIC],
        [390, 70, GOLD],
      ].map(([x, height, fill]) => (
        <rect
          key={x}
          x={x}
          y={156 - Number(height)}
          width="22"
          height={height}
          rx="8"
          fill={fill as string}
        />
      ))}
      <rect x="264" y="188" width="164" height="124" rx="22" fill={GRAPE} />
      <rect x="284" y="208" width="72" height="12" rx="6" fill="white" />
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((cell) => (
        <rect
          key={cell}
          x={284 + (cell % 5) * 26}
          y={236 + Math.floor(cell / 5) * 30}
          width="20"
          height="22"
          rx="7"
          fill={cell === 6 ? GOLD : cell % 3 === 0 ? SKY : ICE}
        />
      ))}
    </Frame>
  );
}

function Sphere({ label }: { label: string }) {
  return (
    <Frame label={label}>
      <defs>
        <radialGradient id="banniere-sphere" cx="0.36" cy="0.3" r="0.8">
          <stop offset="0" stopColor={SKY} />
          <stop offset="0.45" stopColor={ELECTRIC} />
          <stop offset="1" stopColor={GRAPE} />
        </radialGradient>
      </defs>
      <ellipse cx="240" cy="304" rx="112" ry="14" fill={NIGHT} />
      <ellipse
        cx="240"
        cy="176"
        rx="196"
        ry="54"
        stroke={LINE}
        strokeWidth="10"
        transform="rotate(-16 240 176)"
      />
      <circle cx="240" cy="176" r="112" fill="url(#banniere-sphere)" />
      <path
        d="M49 232a196 54 -16 0 0 382 -112"
        stroke={SKY}
        strokeWidth="10"
        strokeLinecap="round"
      />
      <circle cx="431" cy="120" r="13" fill={GOLD} />
    </Frame>
  );
}

function Phone({ label }: { label: string }) {
  return (
    <Frame label={label}>
      <circle cx="240" cy="180" r="150" fill={NIGHT} />
      <rect x="168" y="36" width="144" height="288" rx="30" fill={ICE} />
      <rect x="214" y="50" width="52" height="10" rx="5" fill={ICE_LINE} />
      <circle cx="196" cy="88" r="11" fill={GRAPE} />
      <rect x="216" y="82" width="64" height="12" rx="6" fill={ICE_LINE} />
      <rect x="184" y="112" width="112" height="112" rx="16" fill={ELECTRIC} />
      <circle cx="262" cy="146" r="16" fill={SKY} />
      <path d="M184 208l34-38 26 26 20-18 32 30v0a16 16 0 0 1-16 16H200a16 16 0 0 1-16-16z" fill={GRAPE} />
      <rect x="184" y="240" width="88" height="10" rx="5" fill={ICE_LINE} />
      <rect x="184" y="258" width="60" height="10" rx="5" fill={ICE_LINE} />
      <rect x="184" y="284" width="112" height="24" rx="12" fill={NIGHT} />
      {/* Pastilles neutres : aucune ne reprend le logo d'une plateforme. */}
      <g>
        <circle cx="96" cy="92" r="34" fill={GRAPE} />
        <path
          d="M96 108l-17-16a10 10 0 0 1 17-11 10 10 0 0 1 17 11z"
          fill="white"
        />
      </g>
      <g>
        <circle cx="76" cy="238" r="28" fill={SKY} />
        <path d="M67 224l24 14-24 14z" fill={NIGHT} stroke={NIGHT} strokeWidth="6" strokeLinejoin="round" />
      </g>
      <g>
        <circle cx="392" cy="112" r="30" fill={ELECTRIC} />
        <path
          d="M376 104a8 8 0 0 1 8-8h16a8 8 0 0 1 8 8v10a8 8 0 0 1-8 8h-6l-10 9v-9a8 8 0 0 1-8-8z"
          fill="white"
        />
      </g>
      <g>
        <circle cx="404" cy="250" r="36" fill={GOLD} />
        {[
          [386, 14],
          [399, 26],
          [412, 38],
        ].map(([x, height]) => (
          <rect key={x} x={x} y={270 - height} width="9" height={height} rx="4.5" fill={NIGHT} />
        ))}
      </g>
    </Frame>
  );
}

export const BANNER_ILLUSTRATIONS: Record<
  ServiceBannerKind,
  (props: { label: string }) => ReactNode
> = {
  laptop: Laptop,
  panels: Panels,
  sphere: Sphere,
  phone: Phone,
};
