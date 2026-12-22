#!/usr/bin/env python3
"""
Assemble les rendus Blender et les interfaces HTML en images finales.

Usage : python3 rendre-ecrans.py
Entrées : rendus/*.png (voir rendre-produits.sh), *.html
Sorties : public/scene/ecrans/*.webp (pleine taille et « -mobile »), courbe et manifeste JSON
Besoins : Playwright, Pillow et numpy de la machine (aucune dépendance du projet).
"""
import io
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from playwright.sync_api import sync_playwright

ICI = Path(__file__).resolve().parent
RENDUS = ICI / "rendus"
SORTIE = ICI.parents[2] / "public/scene/ecrans"
SORTIE.mkdir(parents=True, exist_ok=True)
# On réécrit sur place, sans supprimer : effacer puis recréer fait naître des doublons iCloud (« nom 2.webp »).

manifeste = {
    "description": "Écrans et éléments de la scène 3D. Zones normalisées 0..1 dans l'image, origine en haut à gauche.",
    "conseils": [
        "Textures : colorSpace SRGB, matériau sans éclairage (MeshBasicMaterial, toneMapped false) pour garder les couleurs.",
        "Fonds transparents : alpha non prémultiplié dans les fichiers, couleur prolongée sous le transparent (pas de frange).",
        "Vue de biais : anisotropie au maximum, mipmaps actives.",
    ],
    "images": [],
}


# ------------------------------------------------------------------ images
def ouvrir(nom):
    return Image.open(RENDUS / f"{nom}.png").convert("RGBA")


def prolonger(im):
    """Étend la couleur du bord sous les pixels transparents, pour un filtrage sans frange."""
    fond = Image.new("RGB", im.size, im.convert("RGBa").resize((1, 1), Image.BOX).convert("RGBA").convert("RGB").getpixel((0, 0)))
    # Du plus grossier au plus fin : chaque niveau couvre ce que son voisinage connaît.
    for k in (64, 16, 4):
        petit = im.convert("RGBa").resize((max(1, im.width // k), max(1, im.height // k)), Image.BOX).convert("RGBA")
        connu = petit.getchannel("A").point(lambda v: 255 if v > 40 else 0)
        fond.paste(petit.convert("RGB").resize(im.size, Image.NEAREST), mask=connu.resize(im.size, Image.NEAREST))
    r = im.convert("RGB")
    fond.paste(r, mask=im.getchannel("A").point(lambda v: 255 if v > 12 else 0))
    fond.putalpha(im.getchannel("A"))
    return fond


def enregistrer(im, nom, langue, usage, plafond_ko, **extra):
    """WebP pleine taille + moitié, à la meilleure qualité qui tient dans le plafond."""
    transparent = im.mode == "RGBA" and im.getchannel("A").getextrema()[0] < 255
    fichiers = {}
    for suffixe, k, plafond in (("", 1, plafond_ko), ("-mobile", 2, plafond_ko * 0.6)):
        v = im if k == 1 else im.convert("RGBa" if transparent else "RGB").resize(
            (round(im.width / k), round(im.height / k)), Image.LANCZOS).convert("RGBA" if transparent else "RGB")
        v = prolonger(v) if transparent else v.convert("RGB")
        bas, haut, garde = 66, 94, None
        while bas <= haut:  # dichotomie sur la qualité
            q = haut if garde is None and haut == 94 and bas == 66 else (bas + haut) // 2
            b = io.BytesIO()
            v.save(b, "WEBP", quality=q, method=5, exact=transparent, alpha_quality=100)
            if b.tell() <= plafond * 1024:
                garde, bas = (q, b), q + 1
            else:
                haut = q - 1
        assert garde, f"{nom} ne tient pas dans {plafond} Ko"
        q, b = garde
        f = f"{nom}{suffixe}.webp"
        (SORTIE / f).write_bytes(b.getvalue())
        fichiers["mobile" if suffixe else "plein"] = {
            "fichier": f, "largeur": v.width, "hauteur": v.height, "poidsKo": round(b.tell() / 1024, 1), "qualite": q}
        print(f"{f:44s} {v.width}x{v.height} {b.tell()/1024:6.1f} Ko q{q}")
    manifeste["images"].append({"nom": nom, "langue": langue, "usage": usage, "transparent": transparent, **fichiers, **extra})


# Détourage, puis version posée : même objet avec une ombre de contact bleu marine.
boites = {}
# Par objet : centre x de l'ombre, demi-largeur (en part de la largeur), remontée (en part de la hauteur).
OMBRES = {"lampe": ("lampe-posee", 0.5, 0.44, 0.018), "vase": ("vase-pose", 0.5, 0.25, 0.026), "tasse": ("tasse-posee", 0.5, 0.4, 0.075)}
for p, (pose, cx, dl, rem) in OMBRES.items():
    net = ouvrir(p)
    x0, y0, x1, y1 = net.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    m = 12
    net = net.crop((max(0, x0 - m), max(0, y0 - m), min(net.width, x1 + m), min(net.height, y1 + m)))
    boites[p] = net
    g = 120  # marge tout autour : place de l'ombre, retirée au cadrage dans base.css
    l, h = net.size
    toile = Image.new("RGBA", (l + 2 * g, h + 2 * g), (17, 29, 74, 0))
    for etale, opacite, flou in ((1.0, 120, 14), (1.2, 80, 38)):
        o = Image.new("L", toile.size, 0)
        r, yb = dl * l * etale, g + h - m - rem * h
        ImageDraw.Draw(o).ellipse((g + cx * l - r, yb - r * 0.16, g + cx * l + r, yb + r * 0.2), fill=opacite)
        couche = Image.new("RGBA", toile.size, (17, 29, 74, 0))
        couche.putalpha(o.filter(ImageFilter.GaussianBlur(flou)))
        toile.alpha_composite(couche)
    toile.alpha_composite(net, (g, g))
    toile.save(RENDUS / f"{pose}.png")
    with open(RENDUS / "cadrage.css", "a" if p != "lampe" else "w") as f:
        f.write(f".photo.{p} img {{ --r: {g / h:.5f}; }}\n")

# Décors : mur lissé là où il est nu, pour effacer les traînées du débruitage, puis
# grain d'une fraction de niveau qui évite les paliers visibles d'un dégradé en 8 bits.
def mur(nom, boite, rayons):
    im = Image.open(RENDUS / f"{nom}.png").convert("RGB")
    m = Image.new("L", im.size, 0)
    ImageDraw.Draw(m).rectangle(boite(*im.size), fill=255)
    k = np.asarray(m.filter(ImageFilter.GaussianBlur(40)), np.float32)[..., None] / 255
    x = np.asarray(im, np.float32)
    flou = np.pad(x, [(99, 99), (99, 99), (0, 0)], mode="edge")
    for axe, r in enumerate(rayons):
        for _ in range(3):
            cumul = np.cumsum(np.insert(flou, 0, 0, axis=axe), axis=axe, dtype=np.float64)
            n = flou.shape[axe]
            i = np.arange(n)
            h, l = np.minimum(i + r + 1, n), np.maximum(i - r, 0)
            taille = (h - l).reshape([-1 if a == axe else 1 for a in range(3)])
            flou = (np.take(cumul, h, axe) - np.take(cumul, l, axe)) / taille
    flou = flou[99:-99, 99:-99]
    grain = np.random.default_rng(7).normal(0, 0.9, (*x.shape[:2], 1))
    y = x * (1 - k) + (flou + grain) * k
    Image.fromarray(np.clip(np.round(y), 0, 255).astype(np.uint8)).save(RENDUS / f"{nom}-lisse.png")


mur("bandeau", lambda l, h: (-100, -100, l * 0.5, h + 100), (6, 60))
mur("bandeau-appli", lambda l, h: (-100, -100, l + 100, h * 0.29), (30, 30))

USAGES = {"lampe": "Lampe globe", "vase": "Vase cannelé", "tasse": "Tasse en grès et sa soucoupe"}
for p, im in boites.items():
    enregistrer(im, f"produit-{p}", None, f"{USAGES[p]}, détouré sans ombre : sort de l'ordinateur par l'arrière.", 60)


# ------------------------------------------------------------------ écrans
def zones(page, racine, w, h):
    """Rectangles normalisés des éléments data-zone, relatifs à la racine capturée."""
    r = page.evaluate(
        """(sel) => { const r = document.querySelector(sel).getBoundingClientRect();
        return [...document.querySelectorAll(sel + ' [data-zone]')].map(n => { const b = n.getBoundingClientRect();
        return [n.dataset.zone, b.x - r.x, b.y - r.y, b.width, b.height]; }); }""", racine)
    z = {}
    for n, x, y, a, b in r:
        if n.startswith("produit-"):  # sans la marge de l'ombre : la zone épouse le produit détouré
            l, v = boites[n.removeprefix("produit-")].size
            x, a = x + a * 120 / (l + 240), a * l / (l + 240)
            y, b = y + b * 120 / (v + 240), b * v / (v + 240)
        z[n] = {"x": round(x / w, 4), "y": round(y / h, 4), "largeur": round(a / w, 4), "hauteur": round(b / h, 4)}
    return z


with sync_playwright() as pw:
    nav = pw.chromium.launch()

    def page(fichier, l, h, k, requete):
        p = nav.new_page(viewport={"width": l, "height": h}, device_scale_factor=k)
        p.on("pageerror", lambda e: (_ for _ in ()).throw(RuntimeError(str(e))))
        p.goto(f"file://{ICI}/{fichier}?{requete}", wait_until="networkidle")
        p.evaluate("document.fonts.ready")
        etat = p.evaluate("""() => ({ polices: [...document.fonts].filter(f => f.status === 'loaded').length,
          images: [...document.images].every(i => i.naturalWidth > 0),
          coupes: [...document.querySelectorAll('[data-t]')].filter(n => n.scrollWidth > n.clientWidth + 1 && getComputedStyle(n).display !== 'inline').map(n => n.textContent) })""")
        assert etat["polices"] and etat["images"] and not etat["coupes"], (fichier, requete, etat)
        return p

    def photo(p, sel=None):
        b = (p.locator(sel) if sel else p).screenshot(omit_background=True)
        return Image.open(io.BytesIO(b))

    for lg in ("fr", "en"):
        p = page("boutique.html", 1280, 800, 2, f"lang={lg}")
        enregistrer(photo(p).convert("RGB"), f"boutique-ordinateur-{lg}", lg, "Écran de l'ordinateur, 16:10.", 190, zones=zones(p, "body", 1280, 800))

        p = page("appli.html", 390, 844, 3, f"lang={lg}")
        enregistrer(photo(p).convert("RGB"), f"boutique-appli-{lg}", lg, "Écran du téléphone, scène boutique, 9:19,5.", 150, zones=zones(p, "body", 390, 844))

        # Le site vitrine n'est pas une boutique : ni prix ni panier.
        for f, nom, l, h, k, usage, plafond in (("vitrine.html", "vitrine-ordinateur", 1280, 800, 2, "Écran de l'ordinateur, 16:10 : arrive par le bas quand la boutique défile.", 270),
                                                ("vitrine-appli.html", "vitrine-appli", 390, 844, 3, "Écran du téléphone, 9:19,5 : arrive par le bas quand la boutique défile.", 185)):
            p = page(f, l, h, k, f"lang={lg}")
            assert not any(c.isdigit() or c in "€$" for c in p.inner_text("body")), "Prix sur le site vitrine"
            enregistrer(photo(p).convert("RGB"), f"{nom}-{lg}", lg, usage, plafond, zones=zones(p, "body", l, h))

        p = page("pubs.html", 390, 844, 3, f"lang={lg}")
        assert not any(c.isdigit() for c in p.inner_text("body")), "Chiffre dans le dashboard pubs"
        enregistrer(photo(p).convert("RGB"), f"dashboard-pubs-{lg}", lg, "Écran du téléphone, scène pubs, courbe dessinée.", 110)
        c = p.evaluate("COURBE")
        p = page("pubs.html", 390, 844, 3, f"lang={lg}&sans-courbe")
        enregistrer(photo(p).convert("RGB"), f"dashboard-pubs-sans-courbe-{lg}", lg, "Même écran sans la courbe, sa nappe ni son point : la scène les dessine (courbe-pubs.json).", 110)

        p = page("crm.html", 1200, 1800, 2, f"lang={lg}")
        for i, nom, usage in (("commandes", "crm-commandes", "Panneau principal « Commandes », vignettes posées."),
                              ("attente", "crm-commandes-en-attente", "Carte « Commandes en attente »."),
                              ("stock", "crm-stock-a-ecouler", "Carte « Stock à écouler ».")):
            b = p.locator(f"#{i}").bounding_box()
            enregistrer(photo(p, f"#{i}"), f"{nom}-{lg}", lg, usage, 140 if i == "commandes" else 70, zones=zones(p, f"#{i}", b["width"], b["height"]))
        p = page("crm.html", 1200, 1800, 2, f"lang={lg}&vide")
        b = p.locator("#commandes").bounding_box()
        enregistrer(photo(p, "#commandes"), f"crm-commandes-vide-{lg}", lg, "Panneau « Commandes » aux emplacements vides : à afficher avant que les produits se posent, puis fondu vers crm-commandes.", 140, zones=zones(p, "#commandes", b["width"], b["height"]))

        p = page("volants.html", 1300, 1400, 2, f"lang={lg}")
        for i in ("carte-lampe", "carte-vase", "carte-tasse", "pastille-panier"):
            enregistrer(photo(p, f"#{i}"), f"{i}-{lg}", lg, "Élément volant.", 60)
    nav.close()

# ------------------------------------------------------------------ courbe
L, H = 390, 844
pts = []
for a, b, cc, d in c["segments"]:
    for k in range(20):
        t = k / 20
        u = 1 - t
        pts.append([u**3 * a[j] + 3 * u * u * t * b[j] + 3 * u * t * t * cc[j] + t**3 * d[j] for j in (0, 1)])
pts.append(c["segments"][-1][3])
(SORTIE / "courbe-pubs.json").write_text(json.dumps({
    "description": "Courbe verte du dashboard pubs. Coordonnées normalisées 0..1 dans l'écran (x vers la droite, y vers le bas). Premier point hors écran à gauche : le trait entre par le bord.",
    "ecran": {"largeur": 1170, "hauteur": 2532},
    "couleur": "#43eda0",
    "epaisseur": {"surLargeur": round(c["epaisseur"] / L, 5), "px1170": c["epaisseur"] * 3},
    "bouts": "ronds",
    "nappe": {"couleur": "#43eda0", "opaciteHaut": 0.3, "opaciteBas": 0, "yHaut": round(200 / H, 5), "yBase": round(c["base"] / H, 5)},
    "pointFinal": {"x": round(pts[-1][0] / L, 5), "y": round(pts[-1][1] / H, 5), "rayonSurLargeur": round(c["rayonPoint"] / L, 5),
                   "anneau": {"couleur": "#17296a", "epaisseurSurLargeur": round(c["anneau"] / 2 / L, 5)}},
    "points": [[round(x / L, 5), round(y / H, 5)] for x, y in pts],
}, ensure_ascii=False))
manifeste["courbe"] = "courbe-pubs.json"

# ------------------------------------------------------------------ assemblage du CRM
# Unité : 1 = largeur du verre du panneau principal. x à droite, y en haut, z vers la caméra.
def piece(nom, x, y, z, ry, verre_l):
    im = next(i for i in manifeste["images"] if i["nom"] == f"{nom}-fr")
    v = im["zones"]["verre"]
    l = verre_l / v["largeur"]
    return {"nom": nom, "centre": [x, y, z], "rotationY": ry, "largeurPlan": round(l, 4),
            "hauteurPlan": round(l * im["plein"]["hauteur"] / im["plein"]["largeur"], 4),
            "largeurVerre": verre_l, "hauteurVerre": round(l * v["hauteur"] * im["plein"]["hauteur"] / im["plein"]["largeur"], 4)}


def poses(plan):
    im = next(i for i in manifeste["images"] if i["nom"] == "crm-commandes-fr")
    out = {}
    for p in ("lampe", "vase", "tasse"):
        e = im["zones"][f"emplacement-{p}"]
        out[p] = {"centre": [round(plan["centre"][0] + (e["x"] + e["largeur"] / 2 - 0.5) * plan["largeurPlan"], 4),
                             round(plan["centre"][1] + (0.5 - e["y"] - e["hauteur"] / 2) * plan["hauteurPlan"], 4), round(plan["centre"][2] + 0.01, 4)],
                  "largeur": round(e["largeur"] * plan["largeurPlan"], 4)}
    return out


paysage = [piece("crm-commandes", 0, 0, 0, 0, 1.0), piece("crm-commandes-en-attente", 0.864, 0.2075, 0.04, -0.12, 0.6487), piece("crm-stock-a-ecouler", 0.864, -0.2075, 0.04, -0.12, 0.6487)]
portrait = [piece("crm-commandes", 0, 0.64, 0, 0, 1.0), piece("crm-commandes-en-attente", 0, -0.094, 0, 0, 1.0), piece("crm-stock-a-ecouler", 0, -0.712, 0, 0, 1.0)]
manifeste["assemblageCrm"] = {
    "unite": "1 = largeur du verre du panneau « Commandes ». x à droite, y en haut, z vers la caméra, rotationY en radians.",
    "note": "largeurPlan et hauteurPlan comptent la marge transparente de l'image (halo). largeurVerre et hauteurVerre, non.",
    "paysage": {"pieces": paysage, "poses": poses(paysage[0])},
    "portrait": {"pieces": portrait, "poses": poses(portrait[0])},
}
(SORTIE / "manifeste.json").write_text(json.dumps(manifeste, ensure_ascii=False, indent=2) + "\n")
print("Total", round(sum(f.stat().st_size for f in SORTIE.glob("*.webp")) / 1024), "Ko")
