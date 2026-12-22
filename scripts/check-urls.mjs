#!/usr/bin/env node
/**
 * Aucune adresse morte. Contre un site en marche (local ou preview) :
 *
 *   1. chaque adresse publiée avant la refonte (`adresses-publiees.txt`) répond
 *      200, ou 301 vers une page qui répond 200 ;
 *   2. chaque page du sitemap répond 200, avec un seul <h1>, un titre, une
 *      description, une canonique égale à son adresse, et du JSON-LD valide ;
 *   3. chaque lien et chaque image internes de ces pages mènent quelque part,
 *      ancres comprises ;
 *   4. l'offre cabinet dentaire, accessible seulement par son lien direct,
 *      répond 200 en `noindex` dans ses deux langues, et son adresse n'est
 *      écrite dans aucune autre page, ni dans le sitemap, llms.txt ou
 *      robots.txt ; aucune redirection ne mène à elle ;
 *   5. la démo du cabinet dentaire répond 200 en `noindex`, avec un seul <h1>,
 *      et son adresse n'est écrite que dans l'offre française.
 *
 * Usage : `pnpm check:urls` (http://localhost:3000) ou
 * `pnpm check:urls https://…vercel.app`. Sort en erreur au premier écart.
 */
import { readFileSync } from "node:fs";

const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const published = readFileSync(
  new URL("./adresses-publiees.txt", import.meta.url),
  "utf8"
)
  .split("\n")
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith("#"));

const errors = [];
const cache = new Map();

function load(path) {
  if (!cache.has(path)) {
    cache.set(
      path,
      fetch(base + path, { redirect: "manual" }).then(async (response) => ({
        status: response.status,
        location: response.headers.get("location"),
        html: response.headers.get("content-type")?.startsWith("text/html")
          ? await response.text()
          : (await response.arrayBuffer(), ""),
      }))
    );
  }
  return cache.get(path);
}

/** Par paquets : une image optimisée à la volée occupe un cœur entier. */
async function each(items, task, size = 8) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (queue.length > 0) await task(queue.shift());
    })
  );
}

const decode = (text) =>
  text.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"');

// 1. Anciennes adresses
const moved = [];
await each(published, async (path) => {
  const first = await load(path);
  if (first.status === 200) return;
  if (first.status !== 301) {
    errors.push(`${path} : ${first.status} (attendu 200 ou 301)`);
    return;
  }
  const target = new URL(first.location, base).pathname;
  const { status } = await load(target);
  if (status !== 200) errors.push(`${path} → ${target} : ${status}`);
  moved.push(`${path} → ${target}`);
});

// 2. Pages du sitemap
const sitemap = await (await fetch(`${base}/sitemap.xml`)).text();
const pages = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(
  (match) => new URL(match[1]).pathname
);
const targets = new Map();

await each(pages, async (path) => {
  const { status, html } = await load(path);
  const fail = (text) => errors.push(`${path} : ${text}`);
  if (status !== 200) return fail(String(status));

  const h1 = html.match(/<h1[\s>]/g)?.length ?? 0;
  if (h1 !== 1) fail(`${h1} <h1>`);
  if (!/<title>[^<]{10,}<\/title>/.test(html)) fail("titre absent");
  if (!/<meta name="description" content="[^"]{40,}"/.test(html)) fail("description absente");
  for (const tag of ['property="og:image"', 'name="twitter:card"', 'hrefLang="en"'])
    if (!html.includes(tag)) fail(`${tag} absent`);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!canonical || new URL(canonical).pathname !== path) fail(`canonique ${canonical}`);

  const levels = [...html.matchAll(/<h([1-6])[\s>]/g)].map((match) => Number(match[1]));
  levels.forEach((level, index) => {
    if (index > 0 && level > levels[index - 1] + 1)
      fail(`saut de titre h${levels[index - 1]} → h${level}`);
  });

  for (const [, json] of html.matchAll(
    /<script type="application\/ld\+json">(.*?)<\/script>/gs
  )) {
    try {
      JSON.parse(json);
    } catch {
      fail("JSON-LD illisible");
    }
  }

  // 3. Liens et images
  for (const [, raw] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const url = decode(raw);
    if (!url.startsWith("/") && !url.startsWith("#")) continue;
    if (url.startsWith("//") || url.startsWith("/_next/static")) continue;
    const full = url.startsWith("#") ? path + url : url;
    if (!targets.has(full)) targets.set(full, path);
  }
});

await each(targets, async ([target, from]) => {
  const [path, hash] = target.split("#");
  const { status, html } = await load(path);
  if (status !== 200) errors.push(`${from} pointe vers ${path} : ${status}`);
  else if (hash && !html.includes(`id="${hash}"`))
    errors.push(`${from} pointe vers une ancre absente : ${target}`);
});

// 4. Offre accessible seulement par son lien direct
const direct = ["/offres/site-cabinet-dentaire", "/en/offers/dental-practice-website"];
const hidden = /site-cabinet-dentaire|dental-practice-website/;
const demo = "/demo/cabinet-dentaire";

for (const [index, path] of direct.entries()) {
  const { status, html } = await load(path);
  const fail = (text) => errors.push(`${path} : ${text}`);
  if (status !== 200) {
    fail(String(status));
    continue;
  }
  if (!/<meta name="robots" content="noindex, follow"/.test(html)) fail("noindex absent");
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  if (!canonical || new URL(canonical).pathname !== path) fail(`canonique ${canonical}`);
  const other = direct[1 - index];
  if (!new RegExp(`hrefLang="${index === 0 ? "en" : "fr"}" href="[^"]*${other}"`).test(html))
    fail("hreflang vers l'autre version absent");
  if (!html.includes(`href="${other}"`)) fail("sélecteur de langue vers l'autre version absent");
}

// 5. Démo du cabinet dentaire, liée par la seule offre française
{
  const { status, html } = await load(demo);
  const fail = (text) => errors.push(`${demo} : ${text}`);
  if (status !== 200) fail(String(status));
  else {
    if (!/<meta name="robots" content="noindex, follow"/.test(html)) fail("noindex absent");
    const h1 = html.match(/<h1[\s>]/g)?.length ?? 0;
    if (h1 !== 1) fail(`${h1} <h1>`);
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    if (!canonical || new URL(canonical).pathname !== demo) fail(`canonique ${canonical}`);
    if (!html.includes(`href="${direct[0]}"`)) fail("lien vers l'offre absent");
  }
  if (!(await load(direct[0])).html.includes(`href="${demo}"`))
    errors.push(`${direct[0]} : lien vers la démo absent`);
}

// Pages hors sitemap, page 404 et anciennes adresses du dentiste.
await each(
  [
    "/je",
    "/adresse-inconnue",
    "/en/adresse-inconnue",
    "/site-internet-dentiste",
    "/en/dentist-website",
    "/dentiste",
    "/dentiste/soins",
    "/en/dentiste",
    "/en/dentiste/soins",
  ],
  load
);

for (const [path, pending] of cache) {
  const { location, html } = await pending;
  if (path !== demo && path !== direct[0]) {
    if (location?.includes(demo)) errors.push(`${path} redirige vers ${location}`);
    if (html.includes(demo)) errors.push(`${path} contient l'adresse de la démo`);
  }
  // La démo renvoie vers l'offre : c'est le seul autre lien admis.
  if (direct.includes(path) || path === demo) continue;
  if (location && hidden.test(location)) errors.push(`${path} redirige vers ${location}`);
  if (hidden.test(html)) errors.push(`${path} contient l'adresse de l'offre`);
}
for (const file of ["/sitemap.xml", "/llms.txt", "/robots.txt"]) {
  const response = await fetch(base + file);
  if (!response.ok) errors.push(`${file} : ${response.status}`);
  else {
    const text = await response.text();
    if (hidden.test(text)) errors.push(`${file} contient l'adresse de l'offre`);
    if (text.includes(demo)) errors.push(`${file} contient l'adresse de la démo`);
  }
}

console.log(`Anciennes adresses : ${published.length} testées, ${moved.length} redirigées en 301`);
for (const line of moved.sort()) console.log(`  ${line}`);
console.log(`Pages du sitemap : ${pages.length}. Liens et images internes : ${targets.size}`);

if (errors.length > 0) {
  console.error(`\nKO  ${errors.length} écart(s)\n  ${errors.join("\n  ")}`);
  process.exit(1);
}
console.log("OK  aucune adresse morte");
