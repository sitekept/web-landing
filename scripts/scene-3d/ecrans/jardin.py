"""
Jardin du site vitrine : cyprès, buissons, arche et agaves, rendus sur fond transparent.

Usage (toujours en CPU, un seul rendu à la fois) :
  Blender -b --python-exit-code 1 -P jardin.py -- <jardin | jardin-appli> <sortie.png> [echantillons] [echelle %]
"""
import math
import random
import sys

import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1 :]
vue, sortie = args[0], args[1]
echantillons = int(args[2]) if len(args) > 2 else 64
echelle = int(args[3]) if len(args) > 3 else 50
appli = vue == "jardin-appli"

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
alea = random.Random(11)


# ---------------------------------------------------------------- matières
def lin(h):
    v = [int(h[i : i + 2], 16) / 255 for i in (1, 3, 5)]
    return (*[x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in v], 1)


def matiere(nom, *couleurs, rugueux=0.7):
    """Une couleur, ou plusieurs tirées au hasard feuille par feuille."""
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    nt = m.node_tree
    p = nt.nodes["Principled BSDF"]
    p.inputs["Roughness"].default_value = rugueux
    p.inputs["Base Color"].default_value = lin(couleurs[0])
    if len(couleurs) > 1:
        geo = nt.nodes.new("ShaderNodeNewGeometry")
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        e = ramp.color_ramp.elements
        e[0].color, e[1].color = lin(couleurs[0]), lin(couleurs[-1])
        for i, c in enumerate(couleurs[1:-1], 1):
            e.new(i / (len(couleurs) - 1)).color = lin(c)
        nt.links.new(geo.outputs["Random Per Island"], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], p.inputs["Base Color"])
    return m


PRE = matiere("pre", "#4f9a55", rugueux=0.9)
PRE_LOIN = matiere("pre-loin", "#8dbb62", rugueux=0.9)
CYPRES = matiere("cypres", "#0f4a3a", "#16604a", "#1f7355")
BUIS = matiere("buis", "#1c6b45", "#2f8a4f", "#4aa457")
OLIVE = matiere("olive", "#6f9c4f", "#8fb75c", "#a9cb6d")
AGAVE = matiere("agave", "#4fa79a", "#6fc0ae", rugueux=0.5)
ROSE = matiere("rose", "#ff5d8f", "#ff7fa6", "#ff4477")
BLANCHE = matiere("blanche", "#fff4e2", "#ffe6c4")
TIGE = matiere("tige", "#2f7a45")
TRONC = matiere("tronc", "#8a5a3c")
MUR = matiere("mur", "#fff1dc", rugueux=0.85)
PIERRE = matiere("pierre", "#ffe9cc", rugueux=0.85)
TERRE = matiere("terre", "#e0603a", rugueux=0.75)


# ---------------------------------------------------------------- formes
def maillage(nom, verts, faces, mat, lisse=True):
    me = bpy.data.meshes.new(nom)
    me.from_pydata(verts, [], faces)
    me.materials.append(mat)
    for poly in me.polygons:
        poly.use_smooth = lisse
    ob = bpy.data.objects.new(nom, me)
    scene.collection.objects.link(ob)
    return ob


def tour(nom, profil, mat, x, y, z, n=96):
    """Solide de révolution, profil (rayon, hauteur) du bas vers le haut."""
    verts, faces = [], []
    for r, h in profil:
        verts += [(x + r * math.cos(2 * math.pi * k / n), y + r * math.sin(2 * math.pi * k / n), z + h) for k in range(n)]
    for i in range(len(profil) - 1):
        for k in range(n):
            a, b = i * n + k, i * n + (k + 1) % n
            faces.append((a, b, b + n, a + n))
    return maillage(nom, verts, faces, mat)


def feuilles(nom, points, mat, longueur, largeur):
    """Une feuille pliée par point (position, direction)."""
    verts, faces = [], []
    for p, d in points:
        d = d.normalized()
        cote = d.cross(Vector((alea.uniform(-1, 1), alea.uniform(-1, 1), alea.uniform(-1, 1)))).normalized()
        haut = cote.cross(d)
        l, w = longueur * alea.uniform(0.75, 1.25), largeur * alea.uniform(0.8, 1.2)
        i = len(verts)
        verts += [p, p + d * l * 0.45 + cote * w + haut * w * 0.35, p + d * l, p + d * l * 0.45 - cote * w + haut * w * 0.35, p + d * l * 0.45]
        faces += [(i, i + 1, i + 4), (i + 1, i + 2, i + 4), (i + 2, i + 3, i + 4), (i + 3, i, i + 4)]
    return maillage(nom, verts, faces, mat)


def boule(x, y, z, r, mat, n=1500, aplati=0.86):
    """Buisson taillé en boule."""
    coeur = [(max(r * 0.93 * math.sin(math.pi * k / 24), 0.001), -r * 0.93 * aplati * math.cos(math.pi * k / 24)) for k in range(25)]
    tour("coeur", coeur, mat, x, y, z)
    pts = []
    for _ in range(int(n * r * r / 0.16)):
        v = Vector([alea.gauss(0, 1) for _ in range(3)]).normalized()
        if v.y > 0.45:
            continue
        p = Vector((x + v.x * r * 0.9, y + v.y * r * 0.9, z + v.z * r * 0.9 * aplati))
        pts.append((p, v + 0.75 * Vector([alea.gauss(0, 1) for _ in range(3)]).normalized()))
    feuilles("boule", pts, mat, 0.105, 0.03)


def cypres(x, y, z, h, r):
    def rayon(t):
        return r * (math.sin(math.pi * min(t * 1.25 + 0.12, 1) ** 0.8 * 0.5) if t < 0.3 else 1.0) * (1 - max(t - 0.25, 0) / 0.75) ** 0.72

    tour("coeur", [(max(rayon(k / 40) * 0.88, 0.001), h * k / 40) for k in range(41)], CYPRES, x, y, z)
    pts = []
    for _ in range(int(2600 * h * r)):
        t, a = 1 - math.sqrt(alea.random()), alea.uniform(math.pi * 0.95, math.pi * 2.05)
        t = min(max(t, 0.0), 0.99)
        q = rayon(t) * 0.86
        p = Vector((x + q * math.cos(a), y + q * math.sin(a), z + h * t))
        pts.append((p, Vector((math.cos(a) * 0.6, math.sin(a) * 0.6, 1.0)) + 0.3 * Vector([alea.gauss(0, 1) for _ in range(3)])))
    feuilles("cypres", pts, CYPRES, 0.17, 0.034)


def arbre(x, y, z, h, r, mat):
    tour("tronc", [(0.075, 0), (0.05, h * 0.5), (0.045, h)], TRONC, x, y, z)
    boule(x, y, z + h + r * 0.6, r, mat, n=1700)


def agave(x, y, z, r, tours=4):
    verts, faces = [], []
    n = 12
    for anneau in range(tours):
        leve = 0.28 + 0.36 * anneau
        nb = 11 - 2 * anneau
        for k in range(nb):
            a = 2 * math.pi * (k + 0.5 * (anneau % 2)) / nb + 0.3
            l = r * (1 - 0.13 * anneau)
            i = len(verts)
            for j in range(n + 1):
                t = j / n
                large = r * 0.17 * math.sin(math.pi * min(t * 0.85 + 0.15, 1)) ** 0.8 * (1 if j < n else 0.02)
                d, up = l * t * math.cos(leve * (1 - 0.35 * t)), l * t * math.sin(leve * (1 + 0.25 * t))
                cx, cy = x + d * math.cos(a), y + d * math.sin(a)
                sx, sy = -math.sin(a) * large, math.cos(a) * large
                verts += [(cx + sx, cy + sy, z + up + large * 0.5), (cx, cy, z + up), (cx - sx, cy - sy, z + up + large * 0.5)]
                if j < n:
                    b = i + 3 * j
                    faces += [(b, b + 3, b + 4, b + 1), (b + 1, b + 4, b + 5, b + 2)]
    o = maillage("agave", verts, faces, AGAVE)
    e = o.modifiers.new("epais", "SOLIDIFY")
    e.thickness = r * 0.03


def fleurs(x, y, z, large, nb, mat, haut=0.42):
    for _ in range(nb):
        px, py = x + alea.uniform(-large, large), y + alea.uniform(-0.22, 0.22)
        h, r = haut * alea.uniform(0.6, 1.2), alea.uniform(0.05, 0.085)
        tour("tige", [(0.009, 0), (0.007, h)], TIGE, px, py, z, n=8)
        pts = []
        for _ in range(70):
            v = Vector([alea.gauss(0, 1) for _ in range(3)]).normalized()
            pts.append((Vector((px, py, z + h)) + v * r * 0.35, v))
        feuilles("fleur", pts, mat, r * 1.1, r * 0.3)


def pot(x, y, z, r):
    tour("pot", [(r * 0.62, 0), (r * 0.95, r * 1.35), (r * 1.08, r * 1.36), (r * 1.1, r * 1.62), (r * 0.98, r * 1.64), (r * 0.94, r * 1.45), (0.001, r * 1.45)], TERRE, x, y, z)
    return z + r * 1.45


def colline(x, y, rx, ry, h, mat):
    n, m = 160, 40
    verts, faces = [], []
    for i in range(m + 1):
        a = math.pi / 2 * i / m
        for k in range(n):
            b = 2 * math.pi * k / n
            verts.append((x + rx * math.cos(a) * math.cos(b), y + ry * math.cos(a) * math.sin(b), h * math.sin(a)))
    for i in range(m):
        for k in range(n):
            a, b = i * n + k, i * n + (k + 1) % n
            faces.append((a, b, b + n, a + n))
    maillage("colline", verts, faces, mat)


def arche(x, y, z, l, h, e, ouv):
    """Mur au sommet arrondi, percé d'une porte en plein cintre."""
    dehors = [(-l / 2, 0), (-l / 2, h - l / 2)]
    dehors += [(-l / 2 * math.cos(a), h - l / 2 + l / 2 * math.sin(a)) for a in [math.pi * k / 48 for k in range(1, 48)]]
    dehors += [(l / 2, h - l / 2), (l / 2, 0)]
    ho = h - (l - ouv) / 2
    dedans = [(-ouv / 2, 0), (-ouv / 2, ho - ouv / 2)]
    dedans += [(-ouv / 2 * math.cos(a), ho - ouv / 2 + ouv / 2 * math.sin(a)) for a in [math.pi * k / 48 for k in range(1, 48)]]
    dedans += [(ouv / 2, ho - ouv / 2), (ouv / 2, 0)]
    n = len(dehors)
    verts = [(x + a, y + c, z + b) for c in (0, e) for t in (dehors, dedans) for a, b in t]
    faces = []
    for i in range(n - 1):
        faces += [(i, i + 1, n + i + 1, n + i), (2 * n + i, 3 * n + i, 3 * n + i + 1, 2 * n + i + 1),
                  (i, 2 * n + i, 2 * n + i + 1, i + 1), (n + i, n + i + 1, 3 * n + i + 1, 3 * n + i)]
    o = maillage("arche", verts, faces, MUR, lisse=False)
    b = o.modifiers.new("bord", "BEVEL")
    b.width, b.segments, b.limit_method = 0.02, 3, "ANGLE"


# ---------------------------------------------------------------- jardin
maillage("sol", [(-30, -8, 0), (30, -8, 0), (30, 14, 0), (-30, 14, 0)], [(0, 1, 2, 3)], PRE)
k = 0.5 if appli else 1.0  # le jardin se resserre en largeur sur le téléphone

colline(-5.2 * k, 9.5, 6.5, 3.5, 1.5, PRE_LOIN)
colline(4.8 * k, 10.5, 7.5, 3.5, 1.9, PRE_LOIN)

# Allée de dalles rondes, de l'avant jusqu'à l'arche.
for i, (px, py, r) in enumerate([(0.25, -2.9, 0.46), (-0.32, -2.05, 0.43), (0.12, -1.2, 0.4), (-0.12, -0.35, 0.37), (0.08, 0.45, 0.34), (0.0, 1.2, 0.32), (-0.05, -3.85, 0.48)]):
    tour(f"dalle{i}", [(r, 0), (r, 0.05), (r * 0.97, 0.075), (0.001, 0.08)], PIERRE, px, py, 0)

arche(0, 2.0, 0, 1.9, 2.45, 0.34, 1.12)
arbre(0.1, 4.6, 0, 0.75, 0.62, OLIVE)

if appli:
    CYPS = [(-1.5, 3.0, 3.1, 0.36), (1.62, 3.3, 3.5, 0.4), (-2.35, 4.6, 3.3, 0.42), (2.6, 5.0, 3.2, 0.42)]
    BOULES = [(-1.35, 1.1, 0.5, BUIS), (1.42, 1.25, 0.56, OLIVE), (-1.75, -0.35, 0.42, OLIVE), (1.72, -0.2, 0.44, BUIS), (-2.1, 2.2, 0.6, OLIVE), (2.3, 2.3, 0.62, BUIS)]
    AGAVES = [(-1.12, -1.75, 0.62), (1.35, -2.3, 0.6), (-0.95, -3.75, 0.6), (1.5, -4.1, 0.5)]
    MASSIFS = [(-1.35, -0.85, 0.34, 11, ROSE), (1.3, -1.15, 0.36, 12, BLANCHE), (-0.95, 0.75, 0.2, 6, BLANCHE), (0.98, 0.65, 0.2, 7, ROSE), (-1.5, -2.95, 0.3, 9, BLANCHE), (0.95, -3.5, 0.3, 9, ROSE)]
    POTS = [(-0.86, 1.72, 0.2), (0.86, 1.72, 0.2)]
else:
    CYPS = [(-1.7, 3.0, 2.45, 0.35), (1.8, 3.2, 2.65, 0.38), (-3.1, 4.2, 2.8, 0.44), (3.5, 4.4, 2.6, 0.42), (-4.9, 5.2, 2.55, 0.42), (5.3, 5.0, 2.95, 0.46), (-7.0, 5.6, 2.75, 0.47), (7.2, 5.8, 2.5, 0.46)]
    BOULES = [(-1.55, 1.2, 0.52, BUIS), (1.65, 1.35, 0.58, OLIVE), (-2.7, 1.9, 0.72, OLIVE), (2.95, 1.9, 0.66, BUIS), (-4.0, 1.5, 0.6, BUIS), (4.3, 1.4, 0.74, OLIVE),
              (-5.4, 2.4, 0.85, OLIVE), (5.7, 2.5, 0.8, BUIS), (-3.3, -0.2, 0.44, OLIVE), (3.5, -0.3, 0.46, BUIS), (-4.75, -0.7, 0.5, BUIS), (4.95, -0.9, 0.46, OLIVE)]
    AGAVES = [(-1.65, -1.5, 0.66), (2.0, -1.75, 0.7), (-3.75, -1.95, 0.55), (4.0, -2.05, 0.55)]
    MASSIFS = [(-2.35, 0.1, 0.55, 20, ROSE), (2.45, 0.2, 0.5, 18, BLANCHE), (-2.75, -1.35, 0.4, 13, BLANCHE), (3.05, -1.2, 0.42, 14, ROSE), (-0.98, 0.95, 0.2, 6, BLANCHE), (1.02, 0.9, 0.2, 7, ROSE)]
    POTS = [(-0.9, 1.72, 0.2), (0.9, 1.72, 0.2)]
    arbre(-6.1, 3.4, 0, 1.0, 0.72, BUIS)
    arbre(6.5, 3.6, 0, 1.05, 0.72, OLIVE)

for x, y, h, r in CYPS:
    cypres(x, y, 0, h, r)
for x, y, r, m in BOULES:
    boule(x, y, r * 0.7, r, m)
for a in AGAVES:
    agave(a[0], a[1], 0, a[2])
for x, y, l, nb, m in MASSIFS:
    fleurs(x, y, 0, l, nb, m)
for x, y, r in POTS:
    boule(x, y, pot(x, y, 0, r) + r * 0.75, r * 1.25, BUIS, n=2600)

# Herbe : des brins sur le pré, devant.
brins = []
for _ in range(8000 if appli else 15000):
    x, y = alea.uniform(-3.4, 3.4) if appli else alea.uniform(-7.2, 7.2), alea.uniform(-6.0 if appli else -3.8, 1.9)
    brins.append((Vector((x, y, 0)), Vector((alea.gauss(0, 0.35), alea.gauss(0, 0.35), 1))))
feuilles("herbe", [b for b in brins if abs(b[0].x) > 0.62 or alea.random() < 0.12], BUIS, 0.1, 0.012)

# ---------------------------------------------------------------- lumière et rendu
soleil = bpy.data.lights.new("soleil", "SUN")
soleil.energy, soleil.color, soleil.angle = 4.2, lin("#ffe3b0")[:3], math.radians(5)
o = bpy.data.objects.new("soleil", soleil)
o.rotation_euler = (math.radians(52), 0, math.radians(-38))
scene.collection.objects.link(o)
monde = bpy.data.worlds.new("monde")
scene.world = monde
monde.use_nodes = True
fond = monde.node_tree.nodes["Background"]
fond.inputs["Color"].default_value = lin("#ffe2b8")
fond.inputs["Strength"].default_value = 0.62

cam = bpy.data.cameras.new("cam")
o = bpy.data.objects.new("cam", cam)
scene.collection.objects.link(o)
scene.camera = o
r = scene.render
if appli:
    r.resolution_x, r.resolution_y = 1170, 1500
    cam.lens, o.location, cible = 66, (0, -11.2, 2.9), (0, 0, 0.98)
else:
    r.resolution_x, r.resolution_y = 2560, 1000
    cam.lens, o.location, cible = 40, (0, -11.5, 2.5), (0, 0, 1.18)
o.rotation_euler = (Vector(cible) - o.location).to_track_quat("-Z", "Y").to_euler()

r.engine = "CYCLES"
c = scene.cycles
c.device = "CPU"
c.samples = echantillons
c.use_denoising = True
c.denoiser = "OPENIMAGEDENOISE"
c.denoising_use_gpu = False
c.max_bounces = 6
r.film_transparent = True
r.threads_mode = "FIXED"
r.threads = 7
r.image_settings.file_format = "PNG"
r.image_settings.color_mode = "RGBA"
r.resolution_percentage = echelle
scene.view_settings.view_transform = "Standard"
r.filepath = sortie
bpy.ops.render.render(write_still=True)
print("OK", sortie)
