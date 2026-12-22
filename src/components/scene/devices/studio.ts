import {
  ClampToEdgeWrapping,
  Color,
  DataTexture,
  DataUtils,
  EquirectangularReflectionMapping,
  HalfFloatType,
  LinearFilter,
  LinearSRGBColorSpace,
  RepeatWrapping,
  RGBAFormat,
  Vector3,
} from "three";

/**
 * Le studio photo, écrit en code : un dôme bleu nuit et quelques boîtes à
 * lumière. Il sert deux fois : en texture d'environnement pour l'alu, et en
 * formule exacte dans le verre, dont le reflet reste ainsi parfaitement net.
 */
interface Softbox {
  /** Degrés : 0 = face aux écrans (+Z), 90 = à droite (+X), 180 = derrière. */
  azimut: number;
  hauteur: number;
  /** Demi-tailles, en tangentes d'angle. */
  largeur: number;
  longueur: number;
  /** Inclinaison en degrés. */
  roulis: number;
  /** Largeur du fondu de bord. */
  fondu: number;
  couleur: string;
  puissance: number;
  /** Puissance dans le verre des écrans ; absente : la source n'y paraît pas. */
  verre?: number;
}

const SOFTBOXES: readonly Softbox[] = [
  // Grande source avant gauche, bande avant droite.
  { azimut: -48, hauteur: 34, largeur: 0.62, longueur: 0.5, roulis: -12, fondu: 0.2, couleur: "#ffffff", puissance: 1.2, verre: 1.7 },
  { azimut: 62, hauteur: 12, largeur: 0.16, longueur: 1.1, roulis: 8, fondu: 0.12, couleur: "#f2f6ff", puissance: 1.25, verre: 1.5 },
  // Plafond.
  { azimut: 0, hauteur: 88, largeur: 1.1, longueur: 0.8, roulis: 0, fondu: 0.5, couleur: "#f6f9ff", puissance: 1.0 },
  // Derrière la caméra : donne sa clarté à l'alu vu de face.
  { azimut: 14, hauteur: 10, largeur: 0.36, longueur: 0.3, roulis: -14, fondu: 0.34, couleur: "#ffffff", puissance: 1.0 },
  // Arrière : une grande source douce et une bande.
  { azimut: 198, hauteur: 8, largeur: 0.44, longueur: 0.3, roulis: 14, fondu: 0.4, couleur: "#ffffff", puissance: 0.98 },
  { azimut: 142, hauteur: 8, largeur: 0.14, longueur: 1.2, roulis: -6, fondu: 0.12, couleur: "#eef3ff", puissance: 1.15 },
  // Côtés : à peine teintés. Les vraies pointes de couleur sont ajoutées sur
  // les arrondis seulement (materials.ts), sinon tout un plat se colore.
  { azimut: -112, hauteur: 2, largeur: 0.16, longueur: 1.0, roulis: 0, fondu: 0.2, couleur: "#e3edf6", puissance: 0.85 },
  { azimut: 104, hauteur: 0, largeur: 0.14, longueur: 1.0, roulis: 0, fondu: 0.2, couleur: "#e6e3f8", puissance: 0.85 },
];

const DOME = { bas: "#596177", horizon: "#a3abbc", haut: "#b4bbc9" } as const;

interface Repere {
  centre: Vector3;
  droite: Vector3;
  haut: Vector3;
  couleur: Color;
  box: Softbox;
}

function reperes(): Repere[] {
  return SOFTBOXES.map((box) => {
    const az = (box.azimut * Math.PI) / 180;
    const el = (box.hauteur * Math.PI) / 180;
    const r = (box.roulis * Math.PI) / 180;
    const centre = new Vector3(
      Math.sin(az) * Math.cos(el),
      Math.sin(el),
      Math.cos(az) * Math.cos(el)
    );
    const d = new Vector3(Math.cos(az), 0, -Math.sin(az));
    const h = new Vector3().crossVectors(centre, d);
    const droite = d
      .clone()
      .multiplyScalar(Math.cos(r))
      .addScaledVector(h, Math.sin(r));
    return {
      centre,
      droite,
      haut: new Vector3().crossVectors(centre, droite),
      couleur: new Color(box.couleur).multiplyScalar(box.puissance),
      box,
    };
  });
}

const doux = (a: number, b: number, x: number) => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1);
  return t * t * (3 - 2 * t);
};

/** Environnement équirectangulaire ; Three.js le préfiltre tout seul. */
export function createStudioTexture(largeur: number): DataTexture {
  const hauteur = largeur / 2;
  const data = new Uint16Array(largeur * hauteur * 4);
  const boxes = reperes();
  const bas = new Color(DOME.bas);
  const horizon = new Color(DOME.horizon);
  const haut = new Color(DOME.haut);
  const dir = new Vector3();
  const pixel = new Color();
  const un = DataUtils.toHalfFloat(1);

  for (let j = 0; j < hauteur; j++) {
    const lat = ((j + 0.5) / hauteur - 0.5) * Math.PI;
    for (let i = 0; i < largeur; i++) {
      const lon = ((i + 0.5) / largeur - 0.5) * 2 * Math.PI;
      dir.set(Math.cos(lon) * Math.cos(lat), Math.sin(lat), Math.sin(lon) * Math.cos(lat));
      if (dir.y < 0) pixel.lerpColors(horizon, bas, doux(0, 0.55, -dir.y));
      else pixel.lerpColors(horizon, haut, doux(0, 0.8, dir.y));
      for (const { centre, droite, haut: h, couleur, box } of boxes) {
        const face = dir.dot(centre);
        if (face <= 0.02) continue;
        const x = Math.abs(dir.dot(droite) / face) - box.largeur;
        const y = Math.abs(dir.dot(h) / face) - box.longueur;
        const m = doux(box.fondu, -box.fondu, x) * doux(box.fondu, -box.fondu, y);
        if (m > 0) pixel.lerp(couleur, m);
      }
      const k = (j * largeur + i) * 4;
      data[k] = DataUtils.toHalfFloat(pixel.r);
      data[k + 1] = DataUtils.toHalfFloat(pixel.g);
      data[k + 2] = DataUtils.toHalfFloat(pixel.b);
      data[k + 3] = un;
    }
  }

  const texture = new DataTexture(data, largeur, hauteur, RGBAFormat, HalfFloatType);
  texture.mapping = EquirectangularReflectionMapping;
  texture.colorSpace = LinearSRGBColorSpace;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = ClampToEdgeWrapping;
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

const f = (x: number) => x.toFixed(5);
const v3 = (v: { x: number; y: number; z: number }) =>
  `vec3(${f(v.x)}, ${f(v.y)}, ${f(v.z)})`;

/** `vec3 studio(vec3 dir)` : les sources vues par le verre, bords nets. */
export function studioGlsl(): string {
  const lignes = reperes()
    .filter(({ box }) => box.verre)
    .map(
      ({ centre, droite, haut, box }) =>
        `  c += ${f(box.verre ?? 0)} * softbox(dir, ${v3(centre)}, ${v3(droite)}, ${v3(haut)}, vec2(${f(box.largeur)}, ${f(box.longueur)}));`
    );
  return /* glsl */ `
float softbox(vec3 dir, vec3 c, vec3 d, vec3 h, vec2 t) {
  float face = dot(dir, c);
  if (face < 0.05) return 0.0;
  vec2 p = vec2(dot(dir, d), dot(dir, h)) / face;
  vec2 q = abs(p) - t + 0.08;
  float bord = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - 0.08;
  // Net au bord, un peu moins dense en bas de la source.
  return smoothstep(0.02, -0.02, bord) * mix(0.55, 1.0, smoothstep(-t.y, t.y, p.y));
}
vec3 studio(vec3 dir) {
  vec3 c = vec3(0.0);
${lignes.join("\n")}
  return c;
}`;
}
