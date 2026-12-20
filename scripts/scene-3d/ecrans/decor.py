"""Nature morte du bandeau « Nouvelle collection » : les trois objets dans un décor bleu."""
import math

import bpy


def composer(g):
    """g : espace de noms de produits.py (matières, formes, lumières)."""
    scene, r = g["scene"], g["r"]
    appli = g["vue"] == "bandeau-appli"
    mur = g["matiere"]("decor", "#bfd3fa", Roughness=0.85)
    socle = g["matiere"]("socle", "#cfdefc", Roughness=0.7)

    # Cyclorama : sol, arrondi, mur.
    prof = [(-6.0, 0.0), (2.2, 0.0)]
    prof += [(2.2 + 1.2 * math.sin(a), 1.2 - 1.2 * math.cos(a)) for a in [math.pi / 2 * k / 40 for k in range(1, 41)]]
    prof += [(3.4, 9.0)]
    verts, faces = [], []
    for y, z in prof:
        verts += [(-14, y, z), (14, y, z)]
    for i in range(len(prof) - 1):
        faces.append((2 * i, 2 * i + 1, 2 * i + 3, 2 * i + 2))
    g["maillage"]("cyclo", verts, faces, mur)

    def palier(nom, x, y, rayon, h):
        p = g["arrondir"]([(0, 0, 0), (rayon, 0, 0), (rayon, h, 0.02), (0, h, 0)], 12)
        o = g["tour"](nom, p, socle, n=360)
        o.location = (x, y, 0)

    if appli:
        la, va, ta = (-0.98, 0.35), (-0.06, 0.1), (0.84, -0.72)
        hv = 0.34
        palier("palier-vase", *va, 0.56, hv)
        hl, ht = 0.0, 0.0
    else:
        la, va, ta = (1.35, 0.55), (2.5, 0.35), (3.62, -0.2)
        hv, hl, ht = 0.34, 0.0, 0.2
        palier("palier-vase", *va, 0.58, hv)
        palier("palier-tasse", *ta, 0.78, ht)

    o = g["lampe"](0.98)
    o.location = (*la, hl)
    o = g["vase"]()
    o.location = (*va, hv)
    o = g["tasse"]()
    o.location = (*ta, ht)
    o.rotation_euler[2] = math.radians(-28)

    # Le globe éclaire vraiment le décor : lampe chaude cachée à l'intérieur.
    l = bpy.data.lights.new("chaud", "POINT")
    l.energy, l.color, l.shadow_soft_size = 55, g["lin"]("#ffcf96")[:3], 0.4
    ob = bpy.data.objects.new("chaud", l)
    ob.location = (*la, hl + 1.555)
    scene.collection.objects.link(ob)
    globe = next(x for x in bpy.data.objects if x.name == "globe")
    globe.visible_shadow = False

    g["monde"]("#c6d2ff", 0.34, 0.6)
    cx = 0 if appli else 2.0
    g["boite"]("cle", (cx - 3.6, -3.4, 4.6), (cx, 0, 0.6), (1.5, 1.5), 260, "#fbf7f2")
    g["boite"]("contre", (cx + 4.0, 0.6, 2.6), (cx, 0, 0.8), (0.6, 2.6), 90, "#cfe9ff")

    if not appli:
        # Côté titre : le mur reste clair et régulier.
        g["boite"]("mur-titre", (-3.6, -5.5, 4.2), (-3.8, 3.2, 1.0), (3.5, 2.0), 95, "#eaf0ff")

    if appli:
        r.resolution_x, r.resolution_y = 1170, 1260
        g["camera"]((0.03, -9.6, 2.55), (0.03, 0, 1.55), 82)
    else:
        r.resolution_x, r.resolution_y = 2560, 744
        g["camera"]((0.42, -14.5, 2.5), (0.42, 0, 0.98), 61)
