import type { IUniform } from "three";

/** Ce qui anime le fil, partagé par son cœur et son halo. */
export interface ThreadUniforms extends Record<string, IUniform> {
  uTime: IUniform<number>;
  uTalk: IUniform<number>;
  uVoice: IUniform<number>;
  uYaw: IUniform<number>;
  uUnwind: IUniform<number>;
  uPress: IUniform<number>;
  uFlat: IUniform<number>;
}

export const COIL = /* glsl */ `
  #define TAU 6.28318530718
  #define TURNS 13.0
  #define THREAD_RADIUS 0.021
  #define LOGO_DEPTH 0.05

  uniform float uTime;
  uniform float uTalk;
  uniform float uVoice;
  uniform float uYaw;
  uniform float uUnwind;
  uniform float uPress;
  uniform float uFlat;

  // L'énergie qui parcourt le fil : des paquets qui filent vers les bouts.
  float energyAt(float u) {
    float away = abs(u - 0.5);
    float a = 0.5 + 0.5 * sin(TAU * (away * 5.0 - uTime * 0.45));
    float b = 0.5 + 0.5 * sin(TAU * (u * 3.0 + uTime * 0.23) + 1.7);
    return a * a * (0.6 + 0.4 * b);
  }

  mat2 turn(float angle) {
    float c = cos(angle);
    float s = sin(angle);
    return mat2(c, s, -s, c);
  }

  // Le fil enroulé : une spirale autour de la sphère, puis, à chaque pôle, un
  // entonnoir qui redescend vers le centre et forme le noyau. Là, les deux bouts
  // se rejoignent : au repos, le fil n'a aucune pointe. uUnwind défait
  // les tours jusqu'à n'en garder qu'un et demi : vue de face, cette hélice est
  // déjà un S, que uPress aplatit. \`radial\` sert de repère au tube.
  vec3 coilAt(float u, out vec3 radial) {
    float s = u - 0.5;
    float wound = 1.0 - uUnwind;
    float turns = mix(TURNS, 1.5, uUnwind);
    float theta = TAU * turns * s;

    const float NECK = 0.66;
    float end = min(abs(2.0 * s), 1.0);
    // min() aux bords arrondis : un angle ici se verrait comme un coude du fil.
    float knee = max(0.3 - abs(end / NECK - 1.0), 0.0) / 0.3;
    float climb = min(end / NECK, 1.0) - knee * knee * 0.075;
    // Le fil rentre avant d'arriver au pôle, et ne redescend qu'ensuite : sinon
    // la boucle qui plonge vers le noyau traverse sa voisine.
    float inward = smoothstep(0.57, 1.0, end) * wound;
    float plunge = smoothstep(NECK, 1.0, end) * wound;
    climb = mix(end, climb, wound);

    float radius = mix(0.8, 0.26, inward);
    float latitude = sign(s) * 1.12
      * mix(mix(climb, sin(climb * 1.5708), 0.55 * wound), 0.0, plunge);
    // Déroulé, le fil descend plus vite sur les côtés : des boucles rondes, pas
    // des épingles où le halo se replierait.
    latitude -= uUnwind * 0.14 / turns * sin(2.0 * theta);

    // Au repos, une respiration. Quand elle parle, une onde portée par le fil
    // là où passe l'énergie, comme le tracé d'une voix enroulé sur la sphère.
    radius *= 1.0 + 0.012 * sin(uTime * 0.9 + s * 9.0) * (1.0 - plunge);
    float loud = uTalk * (0.3 + 0.7 * uVoice) * energyAt(u)
      * (1.0 - smoothstep(0.4, NECK, end)) * cos(latitude)
      * (1.0 - smoothstep(0.0, 0.45, uUnwind));
    // L'onde se compte en longueur de fil, pas en tours, pour ne pas se serrer
    // près des pôles, et s'y efface : les boucles s'y frôlent. Elle s'éteint
    // aussi au bord de la sphère : là, le fil file vers l'œil, et la moindre
    // ondulation se verrait comme une pointe. Elle s'éteint enfin dès que le fil
    // se déroule : sur un trait presque droit, elle ferait des rides.
    float along = TAU * TURNS * 0.5 * NECK * sign(s) * sin(1.12 * climb) / 1.12;
    float facing = cos(theta - uYaw);
    float wave = sin(along * 4.5 - uTime * 5.0) * 0.18 * facing * facing * facing * facing;
    latitude += wave * loud;
    radius *= 1.0 + wave * loud * 0.4;

    // Déroulée, l'hélice devient un cylindre à la taille du S.
    float girth = mix(cos(latitude), 0.95, uUnwind);
    float height = mix(sin(latitude), latitude * 0.95, uUnwind);
    vec3 p = vec3(sin(theta) * girth, -height, cos(theta) * girth) * radius;
    radial = normalize(p);

    mat2 yaw = turn(uYaw);
    mat2 lean = turn(0.46 * wound);
    mat2 roll = turn(-0.34 * wound);
    p.xz = yaw * p.xz;
    p.yz = lean * p.yz;
    p.xy = roll * p.xy;
    radial.xz = yaw * radial.xz;
    radial.yz = lean * radial.yz;
    radial.xy = roll * radial.xy;
    p.z *= 1.0 - uPress;
    return p;
  }

  // Rayon du fil : il gonfle là où passe l'énergie. Ses deux bouts, soudés au
  // repos, s'arrondissent puis s'affinent quand il se déroule.
  float radiusAt(float u, float energy) {
    float opening = smoothstep(0.0, 0.1, uUnwind);
    float taper = sqrt(clamp(min(u, 1.0 - u) / max(0.03 * opening, 1e-4), 0.0004, 1.0));
    taper = mix(1.0, taper, min(uUnwind * 400.0, 1.0));
    return THREAD_RADIUS * taper * (1.0 + uTalk * (0.08 + 0.5 * energy));
  }

  // Le trait prend l'épaisseur et la coupe du logo en même temps qu'il s'aplatit.
  float shapeAt() {
    return uFlat * uFlat * (3.0 - 2.0 * uFlat);
  }

  // Dégradé lent le long du fil, du cyan fluo au violet ; violet au noyau, là où
  // les deux bouts se rejoignent. À plat, la pointe du haut reste violette : le
  // court retour au cyan n'y ferait qu'une tache.
  vec3 neonAt(float u, vec3 blue, vec3 violet) {
    float k = 0.5 - 0.5 * cos(TAU * (u * 2.5 + 0.12));
    float tint = max(smoothstep(0.15, 0.85, k), smoothstep(0.09, 0.02, u));
    tint = mix(tint, 1.0, uFlat * step(u, 0.14));
    return mix(blue, violet, tint);
  }

  // Devant : plein feu. Derrière : plus sombre et plus violet.
  float nearness(float depth) {
    return mix(smoothstep(-1.0, 0.75, depth), 1.0, uPress);
  }
`;
