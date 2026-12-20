import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { LOGO_S } from "@/config/logo";
import { SITE } from "@/config/site";
import { heroTagline } from "@/content/accueil";
import { getLocalizedText, type SiteLocale } from "@/i18n/locale";

const SUBTITLE = {
  fr: "CRM, IA, publicités, sites et applications",
  en: "CRM, AI, advertising, websites and apps",
};

/** Gabarito au format `.woff` : `ImageResponse` ne lit pas les `.woff2`. */
function readFont(weight: 500 | 800) {
  return readFile(
    path.join(
      process.cwd(),
      `node_modules/@fontsource/gabarito/files/gabarito-latin-${weight}-normal.woff`
    )
  );
}

/**
 * Image de partage (Open Graph et Twitter), 1200 × 630. Le texte est l'accroche
 * du héros : changer l'accroche change aussi l'image.
 *
 * Couleurs en dur : le moteur d'`ImageResponse` ne lit pas les variables CSS.
 * Ce sont celles de `src/styles/site-tokens.css`.
 */
export async function buildOgImage(locale: SiteLocale) {
  const [medium, extraBold] = await Promise.all([readFont(500), readFont(800)]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "70px 80px",
          background: "#130a52",
          color: "#ffffff",
          fontFamily: "Gabarito",
          fontWeight: 500,
        }}
      >
        <svg
          viewBox={LOGO_S.viewBox}
          width="600"
          height="700"
          style={{ position: "absolute", right: -200, top: -35 }}
        >
          <path d={LOGO_S.path} fill="#1f50f4" />
        </svg>
        <div style={{ display: "flex", fontSize: 40, fontWeight: 800 }}>{SITE.name}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              width: 760,
              fontSize: 104,
              lineHeight: 0.95,
              letterSpacing: -3,
              fontWeight: 800,
            }}
          >
            {getLocalizedText(heroTagline, locale)}
          </div>
          <div style={{ display: "flex", marginTop: 32, fontSize: 36, color: "#ffffff" }}>
            {SUBTITLE[locale]}
          </div>
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Gabarito", data: medium, weight: 500 },
        { name: "Gabarito", data: extraBold, weight: 800 },
      ],
    }
  );
}
