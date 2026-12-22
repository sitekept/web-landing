import { LOGO_S, LOGO_STOPS } from "@/config/logo";
import { buildLogoRails } from "@/components/scene/sphere/logo-rails";

/**
 * Le S du logo derrière la page Tarifs : même tracé et même place que sur les
 * autres pages (`scene-placeholder.tsx`), mais sur fond blanc et avec le vrai
 * dégradé du logo, qui suit le trait. Rendu par le serveur, sans three.js ni
 * JavaScript.
 *
 * Des tuiles de couleur se suivent le long du trait, un flou les fond en
 * dégradé et le tracé du logo les découpe (comme `logo-neon.tsx`).
 */
const TILES = 40;
const [, , WIDTH, HEIGHT] = LOGO_S.viewBox.split(" ").map(Number);
/** Unités du tracé par unité de scène : le S fait 1,9 de haut dans la scène. */
const UNIT = 440 / 1.9;
const FRAME = { x: -40, y: -40, width: WIDTH + 80, height: HEIGHT + 80 } as const;

/** Couleur du logo à la position `u` du trait, de 0 (pointe du haut) à 1. */
function colorAt(u: number): string {
  const next = Math.max(
    1,
    LOGO_STOPS.findIndex((stop) => u <= stop.at)
  );
  const [from, to] = [LOGO_STOPS[next - 1], LOGO_STOPS[next]];
  const t = (u - from.at) / (to.at - from.at);
  const channel = (hex: string, start: number) => parseInt(hex.slice(start, start + 2), 16);
  const mixed = [1, 3, 5].map((start) =>
    Math.round(channel(from.color, start) * (1 - t) + channel(to.color, start) * t)
  );
  return `rgb(${mixed.join(" ")})`;
}

function buildTiles() {
  const { centers, halfWidths, params } = buildLogoRails(TILES + 1);
  const corner = (i: number, side: number) => {
    // Les tuiles débordent des rives : c'est le tracé du logo qui coupe.
    const half = Math.hypot(halfWidths[i * 2], halfWidths[i * 2 + 1]) * UNIT;
    const k = side * Math.min((Math.max(half, 8) + 34) / Math.max(half, 0.5), 60);
    const x = (centers[i * 2] + k * halfWidths[i * 2]) * UNIT + WIDTH / 2;
    const y = HEIGHT / 2 - (centers[i * 2 + 1] + k * halfWidths[i * 2 + 1]) * UNIT;
    return `${Math.round(x)} ${Math.round(y)}`;
  };
  return Array.from({ length: TILES }, (_, i) => {
    const next = Math.min(i + 2, TILES);
    return {
      d: `M${corner(i, -1)}L${corner(next, -1)}L${corner(next, 1)}L${corner(i, 1)}Z`,
      fill: colorAt((params[i] + params[i + 1]) / 2),
    };
  });
}

const tiles = buildTiles();

export function PricingBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-night"
    >
      <svg
        viewBox={LOGO_S.viewBox}
        className="pricing-s absolute -right-[38vw] top-[8vh] h-[105vh] w-auto sm:-right-[8vw]"
      >
        <defs>
          <clipPath id="tarifs-s">
            <path d={LOGO_S.path} />
          </clipPath>
          <filter
            id="tarifs-s-fondu"
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
            {...FRAME}
          >
            <feGaussianBlur stdDeviation={7} />
          </filter>
        </defs>
        <g clipPath="url(#tarifs-s)">
          <g filter="url(#tarifs-s-fondu)">
            {tiles.map((tile) => (
              <path key={tile.d} d={tile.d} fill={tile.fill} />
            ))}
          </g>
        </g>
      </svg>
    </div>
  );
}
