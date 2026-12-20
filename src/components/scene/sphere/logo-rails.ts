import { LOGO_S } from "@/config/logo";

/**
 * Le S du logo vu comme un ruban : deux rives qui partent de la pointe du haut
 * et se rejoignent à la pointe du pied. Le milieu entre les rives donne la
 * ligne du fil, leur écart l'épaisseur du trait : à plat, le fil épouse donc
 * exactement le contour du logo, pointes obliques comprises.
 */
type Point = readonly [number, number];
type Segment = { from: Point; to: Point; c1?: Point; c2?: Point };

/** Hauteur du S dans la scène ; la sphère de verre a un rayon de 1. */
const HEIGHT = 1.9;

export interface LogoRails {
  /** Milieu du trait : x, y par échantillon. */
  centers: Float32Array;
  /** Du milieu vers la rive intérieure : x, y par échantillon. */
  halfWidths: Float32Array;
  /** Dérivée du milieu par rapport à `u`. */
  slopes: Float32Array;
  /** Position de 0 à 1 le long du fil, par échantillon. */
  params: Float32Array;
}

/** Lit le tracé du logo. Il n'utilise que M, H, L, C et Z, en absolu. */
function parsePath(path: string): Segment[] {
  const tokens = path.match(/[MHLCZ]|-?\d+(?:\.\d+)?/g) ?? [];
  const segments: Segment[] = [];
  let pen: Point = [0, 0];
  let i = 0;
  const number = () => Number(tokens[i++]);
  const point = (): Point => [number(), number()];

  while (i < tokens.length) {
    const command = tokens[i++];
    if (command === "Z") break;
    if (command === "M") {
      pen = point();
      continue;
    }
    let segment: Segment;
    if (command === "H") segment = { from: pen, to: [number(), pen[1]] };
    else if (command === "L") segment = { from: pen, to: point() };
    else if (command === "C")
      segment = { from: pen, c1: point(), c2: point(), to: point() };
    else
      throw new Error(`Commande inattendue dans le tracé du logo : ${command}`);
    segments.push(segment);
    pen = segment.to;
  }
  return segments;
}

const mix = (a: Point, b: Point, t: number): Point => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
];

function pointOn({ from, to, c1, c2 }: Segment, t: number): Point {
  if (!c1 || !c2) return mix(from, to, t);
  const a = mix(from, c1, t);
  const b = mix(c1, c2, t);
  const c = mix(c2, to, t);
  return mix(mix(a, b, t), mix(b, c, t), t);
}

/** Coupe un segment droit, pour mettre les deux rives face à face. */
function split(segment: Segment, t: number): [Segment, Segment] {
  const middle = mix(segment.from, segment.to, t);
  return [
    { from: segment.from, to: middle },
    { from: middle, to: segment.to },
  ];
}

const reverse = ({ from, to, c1, c2 }: Segment): Segment => ({
  from: to,
  to: from,
  c1: c2,
  c2: c1,
});

/** `steps + 1` points à distance égale le long d'une suite de segments. */
function resample(segments: Segment[], steps: number): Point[] {
  const fine: Point[] = [];
  for (const segment of segments)
    for (let k = fine.length ? 1 : 0; k <= 48; k++)
      fine.push(pointOn(segment, k / 48));

  const lengths = [0];
  for (let k = 1; k < fine.length; k++)
    lengths.push(
      lengths[k - 1] +
        Math.hypot(fine[k][0] - fine[k - 1][0], fine[k][1] - fine[k - 1][1])
    );

  const total = lengths[lengths.length - 1];
  const result: Point[] = [];
  let k = 1;
  for (let s = 0; s <= steps; s++) {
    const target = (total * s) / steps;
    while (k < fine.length - 1 && lengths[k] < target) k++;
    const span = lengths[k] - lengths[k - 1] || 1;
    result.push(mix(fine[k - 1], fine[k], (target - lengths[k - 1]) / span));
  }
  return result;
}

/**
 * Les deux rives, découpées en sept tronçons qui se font face : pointe, barre,
 * boucle, diagonale, boucle, barre, pointe.
 */
function facingSections(): [Segment[], Segment[]][] {
  const s = parsePath(LOGO_S.path);
  if (s.length !== 16)
    throw new Error("Le tracé du logo a changé : revoir logo-rails.ts");

  // Barre du haut : on la coupe au-dessus de la fin de l'arrondi de la pointe.
  const topCut = (s[0].to[0] - s[2].to[0]) / (s[0].to[0] - s[0].from[0]);
  const [topBar, topTip] = split(s[0], 1 - topCut);
  // Barre du bas : même coupe, en miroir.
  const footCut = (s[8].from[0] - s[10].to[0]) / (s[8].from[0] - s[8].to[0]);
  const [footBar, footTip] = split(s[8], footCut);

  return [
    [[reverse(topTip)], [s[1], s[2]]],
    [[reverse(topBar)], [s[3]]],
    [[reverse(s[15]), reverse(s[14])], [s[4]]],
    [[reverse(s[13])], [s[5]]],
    [[reverse(s[12])], [s[6], s[7]]],
    [[reverse(s[11])], [footBar]],
    [[reverse(s[10]), reverse(s[9])], [footTip]],
  ];
}

/**
 * Échantillons plus serrés là où l'enroulement est large, plus lâches près des
 * bouts, où les tours sont petits.
 */
function paramAt(i: number, samples: number): number {
  const x = (i / (samples - 1)) * 2 - 1;
  return 0.5 + 0.5 * x * (0.82 + 0.18 * x * x * x * x);
}

export function buildLogoRails(samples: number): LogoRails {
  const sections = facingSections().map(([outer, inner]) => {
    const a = resample(outer, 64);
    const b = resample(inner, 64);
    let length = 0;
    for (let k = 1; k < a.length; k++) {
      const before = mix(a[k - 1], b[k - 1], 0.5);
      const after = mix(a[k], b[k], 0.5);
      length += Math.hypot(after[0] - before[0], after[1] - before[1]);
    }
    return { a, b, length };
  });
  const total = sections.reduce((sum, section) => sum + section.length, 0);

  const [, , width, height] = LOGO_S.viewBox.split(" ").map(Number);
  const ink = sections.flatMap(({ a, b }) => [...a, ...b]).map((p) => p[1]);
  const scale = HEIGHT / (Math.max(...ink) - Math.min(...ink));

  const rails: LogoRails = {
    centers: new Float32Array(samples * 2),
    halfWidths: new Float32Array(samples * 2),
    slopes: new Float32Array(samples * 2),
    params: new Float32Array(samples),
  };

  for (let i = 0; i < samples; i++) {
    const u = paramAt(i, samples);
    let rest = u * total;
    let index = 0;
    while (index < sections.length - 1 && rest > sections[index].length)
      rest -= sections[index++].length;
    const { a, b, length } = sections[index];
    const position = Math.min(rest / length, 1) * 64;
    const k = Math.min(Math.floor(position), 63);
    const outer = mix(a[k], a[k + 1], position - k);
    const inner = mix(b[k], b[k + 1], position - k);

    rails.params[i] = u;
    rails.centers[i * 2] = ((outer[0] + inner[0]) / 2 - width / 2) * scale;
    rails.centers[i * 2 + 1] = (height / 2 - (outer[1] + inner[1]) / 2) * scale;
    rails.halfWidths[i * 2] = ((inner[0] - outer[0]) / 2) * scale;
    rails.halfWidths[i * 2 + 1] = (-(inner[1] - outer[1]) / 2) * scale;
  }

  // Aux pointes l'écart est nul : on garde la direction du voisin.
  for (const [tip, next] of [
    [0, 1],
    [samples - 1, samples - 2],
  ])
    for (let axis = 0; axis < 2; axis++)
      rails.halfWidths[tip * 2 + axis] =
        rails.halfWidths[next * 2 + axis] * 0.01;

  for (let i = 0; i < samples; i++) {
    const before = Math.max(i - 1, 0);
    const after = Math.min(i + 1, samples - 1);
    const du = rails.params[after] - rails.params[before];
    for (let axis = 0; axis < 2; axis++)
      rails.slopes[i * 2 + axis] =
        (rails.centers[after * 2 + axis] - rails.centers[before * 2 + axis]) /
        du;
  }
  return rails;
}
