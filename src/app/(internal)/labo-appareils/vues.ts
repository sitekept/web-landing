/** Ce que montre la page : objets, caméra, rotation du téléphone. */
export interface Vue {
  objet: "ordinateur" | "telephone" | "duo";
  /** Degrés. 0 = de face, 90 = à droite, 180 = derrière. */
  azimut: number;
  hauteur: number;
  /** Distance de la caméra à la cible, pour une fenêtre large. */
  distance: number;
  cible: [number, number, number];
  /** Rotation du téléphone sur lui-même, en degrés. */
  tour?: number;
  /** Largeur et hauteur à garder visibles (recul en portrait). */
  cadre?: [number, number];
}

const ORDI: [number, number, number] = [0, -0.46, 0];

export const VUES = {
  "ordi-face": { objet: "ordinateur", azimut: 0, hauteur: 3, distance: 10, cible: ORDI, cadre: [5.5, 4.5] },
  "ordi-trois-quarts": { objet: "ordinateur", azimut: 36, hauteur: 10, distance: 10, cible: ORDI, cadre: [5.5, 4.5] },
  "ordi-profil": { objet: "ordinateur", azimut: 90, hauteur: 4, distance: 12, cible: ORDI, cadre: [2, 4.5] },
  "ordi-dos": { objet: "ordinateur", azimut: 180, hauteur: 4, distance: 10, cible: ORDI, cadre: [5.5, 4.5] },
  "ordi-dos-trois-quarts": { objet: "ordinateur", azimut: 146, hauteur: 14, distance: 5.2, cible: [0, -0.75, -0.2], cadre: [3.4, 2.6] },
  "ordi-charniere": { objet: "ordinateur", azimut: 152, hauteur: 18, distance: 2.6, cible: [0, -0.9, -0.2], cadre: [1.8, 1.4] },
  "ordi-chant": { objet: "ordinateur", azimut: 118, hauteur: 16, distance: 1.7, cible: [2.5, 1.5, -0.07], cadre: [1, 0.9] },
  "ordi-coin": { objet: "ordinateur", azimut: 18, hauteur: 12, distance: 1.5, cible: [2.42, 1.48, 0], cadre: [1, 0.8] },
  "ordi-pied": { objet: "ordinateur", azimut: 28, hauteur: 16, distance: 3.6, cible: [0, -2.25, -0.3], cadre: [2.2, 1.8] },
  "tel-face": { objet: "telephone", azimut: 0, hauteur: 0, distance: 6.2, cible: [0, 0, 0], cadre: [1.6, 3] },
  "tel-trois-quarts": { objet: "telephone", azimut: 0, hauteur: 6, distance: 6.2, cible: [0, 0, 0], tour: -38, cadre: [1.6, 3] },
  "tel-tranche": { objet: "telephone", azimut: 0, hauteur: 0, distance: 6.2, cible: [0, 0, 0], tour: -90, cadre: [1.6, 3] },
  "tel-tranche-pres": { objet: "telephone", azimut: 0, hauteur: 8, distance: 2, cible: [0, 0.45, 0], tour: -72, cadre: [0.8, 1] },
  "tel-dos": { objet: "telephone", azimut: 0, hauteur: 0, distance: 6.2, cible: [0, 0, 0], tour: 180, cadre: [1.6, 3] },
  "tel-dos-trois-quarts": { objet: "telephone", azimut: 0, hauteur: 6, distance: 6.2, cible: [0, 0, 0], tour: 145, cadre: [1.6, 3] },
  "tel-module": { objet: "telephone", azimut: 0, hauteur: 12, distance: 1.8, cible: [0.15, 1.05, 0], tour: 160, cadre: [0.8, 0.8] },
  "tel-coin": { objet: "telephone", azimut: 0, hauteur: 6, distance: 1.6, cible: [0.45, 1.15, 0], tour: -22, cadre: [0.8, 0.8] },
  "tel-bas": { objet: "telephone", azimut: 0, hauteur: -48, distance: 2.2, cible: [0, -1.3, -0.06], tour: -14, cadre: [1.4, 1] },
  duo: { objet: "duo", azimut: 0, hauteur: 5, distance: 10.4, cible: [0.35, -0.5, 0], tour: -16, cadre: [6.4, 4.6] },
  "duo-dos": { objet: "duo", azimut: 160, hauteur: 8, distance: 10.4, cible: [0.2, -0.5, 0], tour: -16, cadre: [6.4, 4.6] },
} satisfies Record<string, Vue>;

export type NomVue = keyof typeof VUES;

export const estVue = (nom: string | null): nom is NomVue =>
  nom !== null && nom in VUES;
