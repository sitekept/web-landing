import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Atkinson_Hyperlegible, Marcellus } from "next/font/google";
import { SITE_URL } from "@/lib/site-url";
import { MOTION_BOOT_SCRIPT } from "./_motion/boot-script";
import { CABINET, DEMO_PATH } from "./content";
import { PHOTOS } from "./photos";
import "./demo.css";

/**
 * Layout racine de la démo, à part du site commercial : son propre document,
 * ses polices et son CSS. Rien du site n'y entre (styles, en-tête, pied de
 * page, mesure d'audience), et rien d'ici n'en sort. Les photos viennent de
 * banques gratuites, leur source est notée dans `photos.ts`.
 */
const titleFont = Marcellus({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--police-titre",
});

const textFont = Atkinson_Hyperlegible({
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
  variable: "--police-texte",
});

const title = `${CABINET.name}, cabinet dentaire à Clairombre`;
const description =
  "Démo d’un site de cabinet dentaire : l’accueil, la première visite, les soins, l’équipe et les infos pratiques. Cabinet fictif.";
const shareImage = {
  url: PHOTOS.hero.src,
  width: PHOTOS.hero.width,
  height: PHOTOS.hero.height,
  alt: PHOTOS.hero.alt,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title,
  description,
  // Accessible par le seul bouton de l'offre. robots.txt ne bloque pas la page,
  // sinon le `noindex` ne serait jamais lu.
  robots: { index: false, follow: true },
  alternates: { canonical: DEMO_PATH },
  openGraph: {
    title,
    description,
    url: DEMO_PATH,
    siteName: CABINET.name,
    locale: "fr_FR",
    type: "website",
    images: [shareImage],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [shareImage],
  },
  // Le numéro est fictif : iOS ne doit pas en faire un lien d'appel.
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Donne leur valeur aux marges `env(safe-area-inset-*)`.
  viewportFit: "cover",
  themeColor: "#ebe0ca",
};

export default function DemoLayout({ children }: { children: ReactNode }) {
  return (
    // Le script pose `data-motion` avant l'hydratation : écart attendu.
    <html
      lang="fr"
      className={`${titleFont.variable} ${textFont.variable}`}
      suppressHydrationWarning
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: MOTION_BOOT_SCRIPT }} />
        {children}
      </body>
    </html>
  );
}
