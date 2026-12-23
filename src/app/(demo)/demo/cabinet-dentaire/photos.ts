/**
 * Photos de la démo, sous `public/demo/cabinet-dentaire/`. Toutes viennent
 * d'Unsplash ou de Pexels (licences gratuites) : auteur et page d'origine sont
 * notés ici.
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
  /** La même, voilages prolongés vers le haut : un écran de mobile est vertical. */
  heroTall: {
    src: "/demo/cabinet-dentaire/hero-haute.jpg",
    width: 2400,
    height: 2400,
    alt: "Salon d’accueil avec fauteuil en bois, plante verte et voilages clairs",
    position: "28% 80%",
    author: "Ruben Ramirez",
    source: "https://unsplash.com/photos/XiDbCLyJKd4",
  },
  step1: {
    src: "/demo/cabinet-dentaire/etape-1.jpg",
    width: 1600,
    height: 2000,
    alt: "Café servi sur un plateau en bois, posé sur un fauteuil beige",
    position: "50% 75%",
    author: "Cup of Couple",
    source:
      "https://www.pexels.com/photo/a-coffee-pot-on-a-wooden-serving-stray-6963785/",
  },
  step2: {
    src: "/demo/cabinet-dentaire/etape-2.jpg",
    width: 1600,
    height: 2000,
    alt: "Sophie, en blouse crème, écoute, les mains jointes sous le menton",
    position: "50% 40%",
    author: "Alexander Mass",
    source: "https://unsplash.com/photos/jzovgKvpopQ",
  },
  step3: {
    src: "/demo/cabinet-dentaire/etape-3.jpg",
    width: 1600,
    height: 2000,
    alt: "Sophie, stylo en main, reçoit une patiente autour de documents",
    position: "45% 25%",
    author: "Alexander Mass",
    source: "https://unsplash.com/photos/qV0uZSffBb4",
  },
  step4: {
    src: "/demo/cabinet-dentaire/etape-4.jpg",
    width: 1600,
    height: 2000,
    alt: "Une main remplit un document devant une patiente",
    position: "45% 35%",
    author: "Alexander Mass",
    source: "https://unsplash.com/photos/c3KSsftxniw",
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
    alt: "Sophie, souriante, en blouse crème",
    position: "50% 30%",
    author: "Alexander Mass",
    source: "https://unsplash.com/photos/aekO5sUOTQY",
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
