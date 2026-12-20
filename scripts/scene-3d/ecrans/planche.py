#!/usr/bin/env python3
"""Planches de contrôle : écrans à leur taille réelle dans la page, assemblage du CRM, détourages."""
import json
from pathlib import Path

from PIL import Image

RACINE = Path(__file__).resolve().parents[3]
E, S = RACINE / "public/scene/ecrans", RACINE / ".sessions/captures/ecrans"
M = json.loads((E / "manifeste.json").read_text())
ouvrir = lambda n: Image.open(E / f"{n}.webp").convert("RGBA")


def poser(fond, nom, x, y, l):
    i = ouvrir(nom).convert("RGBa")
    i = i.resize((round(l), round(i.height * l / i.width)), Image.LANCZOS).convert("RGBA")
    fond.alpha_composite(i, (round(x), round(y)))
    return i.height


def toile(l, h, c="#13234d"):
    return Image.new("RGBA", (l, h), c)


# 1. Lisibilité réelle : ordinateur à 600 px, téléphone à 220 px.
t = toile(1440, 1020)
for k, lg in enumerate(("fr", "en")):
    y = 20 + k * 500
    poser(t, f"boutique-ordinateur-{lg}", 20, y, 600)
    for i, n in enumerate(("boutique-appli", "dashboard-pubs", "dashboard-pubs-sans-courbe")):
        poser(t, f"{n}-{lg}", 660 + i * 250, y, 220)
t.convert("RGB").save(S / "planche-lisibilite.png")


# 2. CRM assemblé selon le manifeste (vu de face, rotation ignorée).
def crm(fond, sens, lg, cx, cy, u, vide=False):
    for p in M["assemblageCrm"][sens]["pieces"]:
        x, y, _ = p["centre"]
        n = p["nom"] + ("-vide" if vide and p["nom"] == "crm-commandes" else "")
        poser(fond, f"{n}-{lg}", cx + (x - p["largeurPlan"] / 2) * u, cy - (y + p["hauteurPlan"] / 2) * u, p["largeurPlan"] * u)


t = toile(1900, 1500)
crm(t, "paysage", "fr", 400, 360, 680)
crm(t, "paysage", "en", 400, 1060, 680, vide=True)
for q, pos in M["assemblageCrm"]["paysage"]["poses"].items():  # produits posés aux coordonnées du manifeste
    x, y, _ = pos["centre"]
    i = ouvrir(f"produit-{q}")
    l = pos["largeur"] * 680 * 0.86 * min(1, i.width / i.height)
    poser(t, f"produit-{q}", 400 + x * 680 - l / 2, 1060 - y * 680 - l * i.height / i.width / 2, l)
crm(t, "portrait", "fr", 1620, 620, 360)
t.convert("RGB").save(S / "planche-crm.png")

# 3. Produits et éléments volants, sur le bleu de la page et sur fond clair.
t = toile(1800, 1300)
t.paste(Image.new("RGBA", (900, 700), "#f5f8ff"), (900, 0))
for d in (0, 900):
    poser(t, "produit-lampe", d + 40, 30, 260)
    poser(t, "produit-vase", d + 330, 200, 270)
    poser(t, "produit-tasse", d + 630, 330, 250)
for i, n in enumerate(("carte-lampe-fr", "carte-vase-fr", "carte-tasse-en")):
    poser(t, n, 40 + i * 420, 740, 388)
poser(t, "pastille-panier-fr", 1330, 860, 327)
poser(t, "pastille-panier-en", 1330, 1040, 283)
t.convert("RGB").save(S / "planche-produits.png")
