/**
 * Photos de la démo, sous `public/demo/cabinet-dentaire/`. Toutes viennent
 * d'Unsplash (licence gratuite) : auteur et page d'origine sont notés ici.
 */
export interface Photo {
  src: string;
  /** Dimensions réelles du fichier. */
  width: number;
  height: number;
  alt: string;
  /** Point de la photo gardé dans le cadre quand il la recoupe. */
  position: string;
  author: string;
  source: string;
}

export const PHOTOS = {
  hero: {
    src: "/demo/cabinet-dentaire/hero.jpg",
    width: 2400,
    height: 1600,
    alt: "Salon d’accueil avec fauteuil en bois, plante verte et voilages clairs",
    position: "38% 50%",
    author: "Ruben Ramirez",
    source: "https://unsplash.com/photos/XiDbCLyJKd4",
  },
  step1: {
    src: "/demo/cabinet-dentaire/etape-1.jpg",
    width: 1600,
    height: 2000,
    alt: "Tasse de café posée sur des lainages crème, sur une chaise en bois",
    position: "50% 45%",
    author: "Kateryna Hliznitsova",
    source: "https://unsplash.com/photos/S6L9uvOwCq8",
  },
  step2: {
    src: "/demo/cabinet-dentaire/etape-2.jpg",
    width: 1600,
    height: 2000,
    alt: "Une femme en gilet crème écoute une autre femme, vue de dos",
    position: "50% 25%",
    author: "HLS 44",
    source: "https://unsplash.com/photos/u8S2s4hWLgQ",
  },
  step3: {
    src: "/demo/cabinet-dentaire/etape-3.jpg",
    width: 1600,
    height: 2000,
    alt: "Une praticienne, stylo en main, reçoit une patiente autour de documents",
    position: "45% 25%",
    author: "Alexander Mass",
    source: "https://unsplash.com/photos/qV0uZSffBb4",
  },
  step4: {
    src: "/demo/cabinet-dentaire/etape-4.jpg",
    width: 1600,
    height: 2000,
    alt: "Une main écrit sur un bloc-notes posé sur une table en bois",
    position: "50% 60%",
    author: "Zach Camp",
    source: "https://unsplash.com/photos/S4YNfBXYLVM",
  },
  care1: {
    src: "/demo/cabinet-dentaire/soin-1.jpg",
    width: 1200,
    height: 1500,
    alt: "Verre d’eau sur une table en bois, dans la lumière du soleil",
    position: "40% 60%",
    author: "Giorgio Trovato",
    source: "https://unsplash.com/photos/nxhqxf1FJBY",
  },
  care2: {
    src: "/demo/cabinet-dentaire/soin-2.jpg",
    width: 1200,
    height: 1500,
    alt: "Main tenant un petit bol en céramique, ombres de feuillage",
    position: "45% 50%",
    author: "Elina Palm",
    source: "https://unsplash.com/photos/UV0JN2oslZM",
  },
  care3: {
    src: "/demo/cabinet-dentaire/soin-3.jpg",
    width: 1200,
    height: 1500,
    alt: "Courbes lisses de couleur crème",
    position: "50% 50%",
    author: "curaits",
    source: "https://unsplash.com/photos/oiatXgb8wa8",
  },
  care4: {
    src: "/demo/cabinet-dentaire/soin-4.jpg",
    width: 1200,
    height: 1500,
    alt: "Trois vases en terre claire sur un bloc de pierre",
    position: "50% 50%",
    author: "Yana Hurska",
    source: "https://unsplash.com/photos/N5mE5dJotiA",
  },
  portrait1: {
    src: "/demo/cabinet-dentaire/portrait-1.jpg",
    width: 1200,
    height: 1500,
    alt: "Hélène, souriante, en chemise crème",
    position: "50% 35%",
    author: "Brooke Balentine",
    source: "https://unsplash.com/photos/xSEFkIAopxA",
  },
  portrait2: {
    src: "/demo/cabinet-dentaire/portrait-2.jpg",
    width: 1200,
    height: 1500,
    alt: "Mathieu, souriant, en pull clair",
    position: "48% 42%",
    author: "Samuel Yongbo Kwon",
    source: "https://unsplash.com/photos/ZkmGkedpXWo",
  },
  portrait3: {
    src: "/demo/cabinet-dentaire/portrait-3.jpg",
    width: 1200,
    height: 1500,
    alt: "Sophie, lunettes et veste sombre, devant une plante",
    position: "48% 30%",
    author: "Md Ishak Rahman",
    source: "https://unsplash.com/photos/niyAwrzx8jc",
  },
  place1: {
    src: "/demo/cabinet-dentaire/lieu-1.jpg",
    width: 1800,
    height: 1200,
    alt: "Étagères en bois avec livres et vases, fauteuil en cuir",
    position: "45% 50%",
    author: "Ruben Ramirez",
    source: "https://unsplash.com/photos/uV-8dpnYzs8",
  },
  place2: {
    src: "/demo/cabinet-dentaire/lieu-2.jpg",
    width: 1400,
    height: 1750,
    alt: "Fauteuils clairs et plante verte près d’un panneau en bois",
    position: "55% 50%",
    author: "Aditya Citratama",
    source: "https://unsplash.com/photos/kyHMORZfdhc",
  },
} satisfies Record<string, Photo>;
