import { Color } from "three";
import { LOGO_S } from "@/config/logo";
import { buildLogoRails } from "@/components/scene/sphere/logo-rails";
import { NEON, logoColorAt } from "@/components/scene/sphere/palette";

/**
 * Le S du logo en néon, dessiné en SVG : mêmes rives, mêmes couleurs et même
 * halo que le S de la scène 3D, qui prend sa place sans que cela se voie. Rendu
 * par le serveur, donc présent dès la première image, et sans JavaScript.
 *
 * Des tuiles de couleur se suivent le long du trait ; un flou les fond en
 * dégradé. Le vrai tracé du logo les découpe : corps, rives, puis halo.
 */
const TILES = 40;
const [, , WIDTH, HEIGHT] = LOGO_S.viewBox.split(" ").map(Number);
/** Unités du tracé par unité de scène : le S fait 1,9 de haut dans la scène. */
const UNIT = 440 / 1.9;
/** Place autour du S pour son halo. */
const MARGIN = 40;

/** Le cyan et le violet des rives ; même formule que `sphere/coil.ts`. */
function neonAt(u: number, target: Color): Color {
  const smooth = (from: number, to: number, x: number) => {
    const t = Math.min(Math.max((x - from) / (to - from), 0), 1);
    return t * t * (3 - 2 * t);
  };
  const wave = 0.5 - 0.5 * Math.cos(Math.PI * 2 * (u * 2.5 + 0.12));
  const tint = Math.max(smooth(0.15, 0.85, wave), smooth(0.09, 0.02, u));
  return target.set(NEON.bleu).lerp(new Color(NEON.violet), tint);
}

function buildTiles() {
  const { centers, halfWidths, params } = buildLogoRails(TILES + 1);
  // Les tuiles débordent des rives : c'est le tracé du logo qui coupe.
  const reach = (i: number) => {
    const half = Math.hypot(halfWidths[i * 2], halfWidths[i * 2 + 1]) * UNIT;
    return (Math.max(half, 8) + 34) / Math.max(half, 0.5);
  };
  const corner = (i: number, side: number) => {
    const k = side * Math.min(reach(i), 60);
    const x = (centers[i * 2] + k * halfWidths[i * 2]) * UNIT + WIDTH / 2;
    const y =
      HEIGHT / 2 - (centers[i * 2 + 1] + k * halfWidths[i * 2 + 1]) * UNIT;
    return `${Math.round(x)} ${Math.round(y)}`;
  };
  const color = new Color();
  return Array.from({ length: TILES }, (_, i) => {
    const u = (params[i] + params[i + 1]) / 2;
    const next = Math.min(i + 2, TILES);
    return {
      d: `M${corner(i, -1)}L${corner(next, -1)}L${corner(next, 1)}L${corner(i, 1)}Z`,
      body: `#${logoColorAt(u, color).getHexString()}`,
      neon: `#${neonAt(u, color).getHexString()}`,
    };
  });
}

const tiles = buildTiles();

const FRAME = {
  x: -MARGIN,
  y: -MARGIN,
  width: WIDTH + 2 * MARGIN,
  height: HEIGHT + 2 * MARGIN,
} as const;

export function LogoNeon({ id }: { id: string }) {
  const url = (name: string) => `url(#${id}-${name})`;
  const layer = (shade: "body" | "neon") =>
    tiles.map((tile) => <path key={tile.d} d={tile.d} fill={tile[shade]} />);

  return (
    <svg viewBox={LOGO_S.viewBox} aria-hidden="true" focusable="false">
      <defs>
        <path id={`${id}-s`} d={LOGO_S.path} />
        <clipPath id={`${id}-corps`}>
          <use href={`#${id}-s`} />
        </clipPath>
        {[
          ["fondu", 7],
          ["large", 10],
          ["serre", 3.2],
          ["fin", 1.7],
        ].map(([name, blur]) => (
          <filter
            key={name}
            id={`${id}-${name}`}
            filterUnits="userSpaceOnUse"
            colorInterpolationFilters="sRGB"
            {...FRAME}
          >
            <feGaussianBlur stdDeviation={blur} />
          </filter>
        ))}
        <mask id={`${id}-halo`} maskUnits="userSpaceOnUse" {...FRAME}>
          <g fill="none" stroke="white">
            <use href={`#${id}-s`} strokeWidth={26} opacity={0.5} filter={url("large")} />
            <use href={`#${id}-s`} strokeWidth={9} opacity={0.62} filter={url("serre")} />
          </g>
        </mask>
        <mask id={`${id}-rives`} maskUnits="userSpaceOnUse" {...FRAME}>
          <use
            href={`#${id}-s`}
            fill="none"
            stroke="white"
            strokeWidth={9}
            opacity={0.98}
            filter={url("fin")}
          />
        </mask>
        <g id={`${id}-neon`} filter={url("fondu")}>
          {layer("neon")}
        </g>
      </defs>
      <g mask={url("halo")}>
        <use href={`#${id}-neon`} />
        <rect {...FRAME} fill="#3a6cff" opacity={0.28} />
      </g>
      <g clipPath={url("corps")}>
        <g filter={url("fondu")}>{layer("body")}</g>
        <g mask={url("rives")}>
          <use href={`#${id}-neon`} />
          <rect {...FRAME} fill={NEON.coeur} opacity={0.56} />
        </g>
      </g>
    </svg>
  );
}
