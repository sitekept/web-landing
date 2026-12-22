/**
 * Captures de la page /labo-appareils, dans un vrai Chrome avec le GPU.
 * playwright-core n'est pas une dépendance du projet : donner son dossier.
 *
 *   PLAYWRIGHT=/chemin/node_modules/playwright-core \
 *   node scripts/scene-3d/appareils/captures.mjs <sortie> [vue ...]
 *
 * Une vue peut porter des réglages : `ordi-face?glow=1&mix=0.5`.
 * BASE : adresse du serveur. TAILLE : 1440x900@2. PARAMS : paramètres de page.
 */
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright-core");
const [sortie, ...vues] = process.argv.slice(2);
const base = process.env.BASE ?? "http://localhost:3221";
const [, w, h, dpr] = (process.env.TAILLE ?? "1440x900@2").match(/(\d+)x(\d+)@([\d.]+)/);
mkdirSync(sortie, { recursive: true });

const navigateur = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: ["--use-angle=metal", "--enable-gpu"],
});
try {
  const page = await navigateur.newPage({
    viewport: { width: Number(w), height: Number(h) },
    deviceScaleFactor: Number(dpr),
  });
  page.on("console", (m) => {
    if (["error", "warning"].includes(m.type())) console.log(`[console] ${m.text().slice(0, 400)}`);
  });
  page.on("pageerror", (e) => console.log(`[erreur] ${e.message}`));
  await page.goto(`${base}/labo-appareils?ui=0&${process.env.PARAMS ?? ""}`);
  // Pastille de développement de Next : hors sujet sur les captures.
  await page.addStyleTag({ content: "nextjs-portal { display: none }" });
  await page.waitForFunction(() => window.__appareils?.ready, null, { timeout: 90000 });
  for (const vue of vues) {
    const [nom, reste] = vue.split("?");
    const reglages = { vue: nom, azimut: 0, hauteur: 0, tour: 0, glow: 0, mix: 0 };
    for (const [cle, valeur] of new URLSearchParams(reste)) reglages[cle] = Number(valeur);
    const info = await page.evaluate(async (r) => {
      window.__appareils.seek(r);
      await new Promise((f) => requestAnimationFrame(() => requestAnimationFrame(f)));
      const { calls, triangles, gpu, quality } = window.__appareils;
      return { calls, triangles, gpu, quality };
    }, reglages);
    const fichier = `${vue.replace(/[?&=]/g, "_")}${process.env.SUFFIXE ?? ""}.png`;
    await page.screenshot({ path: join(sortie, fichier) });
    console.log(fichier, JSON.stringify(info));
  }
} finally {
  await navigateur.close();
}
