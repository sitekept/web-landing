"""
Modélise et rend les trois produits déco de la boutique (lampe, vase, tasse).

Usage (toujours en CPU, un seul rendu à la fois) :
  Blender -b --python-exit-code 1 -P produits.py -- <vue> <sortie.png> [echantillons] [echelle %]

Vues :
  lampe | vase | tasse            objet détouré, fond transparent, sans ombre
  bandeau | bandeau-appli         nature morte des trois objets dans un décor bleu
"""
import math
import os
import sys

import bpy

args = sys.argv[sys.argv.index("--") + 1 :]
vue, sortie = args[0], args[1]
echantillons = int(args[2]) if len(args) > 2 else 64
echelle = int(args[3]) if len(args) > 3 else 50

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


# ---------------------------------------------------------------- géométrie
def arrondir(points, n=10):
    """Polyligne (r, z, rayon d'arrondi) vers profil lisse."""
    out = []
    for i, (x, y, rad) in enumerate(points):
        if rad == 0 or i in (0, len(points) - 1):
            out.append((x, y))
            continue
        x0, y0 = points[i - 1][:2]
        x1, y1 = points[i + 1][:2]
        a = (x0 - x, y0 - y)
        b = (x1 - x, y1 - y)
        la, lb = math.hypot(*a), math.hypot(*b)
        d = min(rad, la * 0.5, lb * 0.5)
        p0 = (x + a[0] / la * d, y + a[1] / la * d)
        p2 = (x + b[0] / lb * d, y + b[1] / lb * d)
        for k in range(n + 1):
            t = k / n
            u = 1 - t
            # Bézier de poids 0,71 : quasi un arc de cercle.
            w = 0.71
            den = u * u + 2 * w * u * t + t * t
            out.append(
                (
                    (u * u * p0[0] + 2 * w * u * t * x + t * t * p2[0]) / den,
                    (u * u * p0[1] + 2 * w * u * t * y + t * t * p2[1]) / den,
                )
            )
    return out


def spline(points, n=24):
    """Catmull-Rom centripète, passe par tous les points."""
    p = [points[0], *points, points[-1]]
    out = []
    for i in range(1, len(p) - 2):
        p0, p1, p2, p3 = p[i - 1], p[i], p[i + 1], p[i + 2]
        for k in range(n):
            t = k / n
            out.append(
                tuple(
                    0.5
                    * (
                        2 * p1[j]
                        + (p2[j] - p0[j]) * t
                        + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t
                        + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t**3
                    )
                    for j in (0, 1)
                )
            )
    out.append(points[-1])
    return out


def maillage(nom, verts, faces, mat, parent=None):
    me = bpy.data.meshes.new(nom)
    me.from_pydata(verts, [], faces)
    me.validate()
    for poly in me.polygons:
        poly.use_smooth = True
    ob = bpy.data.objects.new(nom, me)
    scene.collection.objects.link(ob)
    if mat:
        me.materials.append(mat)
    if parent:
        ob.parent = parent
    return ob


def tour(nom, profil, mat, n=256, modul=None, parent=None):
    """Révolution autour de Z. modul(theta, indice) multiplie le rayon."""
    verts, faces = [], []
    for i, (r, z) in enumerate(profil):
        for k in range(n):
            th = 2 * math.pi * k / n
            rr = max(r, 1e-4) * (modul(th, i) if modul else 1)
            verts.append((rr * math.cos(th), rr * math.sin(th), z))
    for i in range(len(profil) - 1):
        for k in range(n):
            a, b = i * n + k, i * n + (k + 1) % n
            faces.append((a, b, b + n, a + n))
    return maillage(nom, verts, faces, mat, parent)


# ---------------------------------------------------------------- matières
def lin(h):
    h = h.lstrip("#")
    c = [int(h[i : i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c] + [1]


def matiere(nom, couleur, **kw):
    m = bpy.data.materials.new(nom)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = lin(couleur)
    for k, v in kw.items():
        b.inputs[k.replace("_", " ")].default_value = v
    return m


def grain(m, taille, force, melange=None):
    """Grain très fin de céramique ; melange = couleur des mouchetures."""
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    tex = nt.nodes.new("ShaderNodeTexNoise")
    tex.inputs["Scale"].default_value = taille
    tex.inputs["Detail"].default_value = 4
    co = nt.nodes.new("ShaderNodeTexCoord")
    nt.links.new(co.outputs["Object"], tex.inputs["Vector"])
    bump = nt.nodes.new("ShaderNodeBump")
    bump.inputs["Strength"].default_value = force
    bump.inputs["Distance"].default_value = 0.004
    nt.links.new(tex.outputs["Fac"], bump.inputs["Height"])
    nt.links.new(bump.outputs["Normal"], b.inputs["Normal"])
    if melange:
        vor = nt.nodes.new("ShaderNodeTexNoise")
        vor.inputs["Scale"].default_value = 42
        vor.inputs["Detail"].default_value = 2
        nt.links.new(co.outputs["Object"], vor.inputs["Vector"])
        ramp = nt.nodes.new("ShaderNodeValToRGB")
        ramp.color_ramp.elements[0].position = 0.66
        ramp.color_ramp.elements[0].color = b.inputs["Base Color"].default_value
        ramp.color_ramp.elements[1].position = 0.74
        ramp.color_ramp.elements[1].color = lin(melange)
        nt.links.new(vor.outputs["Fac"], ramp.inputs["Fac"])
        nt.links.new(ramp.outputs["Color"], b.inputs["Base Color"])


ALU = matiere("alu", "#d5d9e0", Metallic=1.0, Roughness=0.26)
BLEU = matiere("ceramique-bleue", "#3a59e4", Roughness=0.5)
grain(BLEU, 150, 0.2)
BLANC = matiere("gres-blanc", "#f1efe9", Roughness=0.55)
grain(BLANC, 110, 0.2, melange="#8d93a8")
EMAIL = matiere("email-bleu", "#3553e6", Roughness=0.16, Coat_Weight=0.6, Coat_Roughness=0.06)


def opale(force):
    """Verre opalin allumé : presque blanc au centre, ambré vers le bord."""
    # Base sombre : la lumière vient de l'intérieur, les boîtes du studio
    # n'ajoutent que leurs reflets et le globe ne brûle pas.
    m = matiere("opale", "#2a2622", Roughness=0.3, Coat_Weight=0.3, Coat_Roughness=0.08)
    nt = m.node_tree
    b = nt.nodes["Principled BSDF"]
    lw = nt.nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.5
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = "EASE"
    e = ramp.color_ramp.elements
    e[0].position, e[0].color = 0.0, lin("#fffaf0")
    e[1].position, e[1].color = 1.0, lin("#f3b676")
    milieu = e.new(0.52)
    milieu.color = lin("#ffedcf")
    nt.links.new(lw.outputs["Facing"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], b.inputs["Emission Color"])
    b.inputs["Emission Strength"].default_value = force
    return m


# ---------------------------------------------------------------- produits
def vide(nom):
    ob = bpy.data.objects.new(nom, None)
    scene.collection.objects.link(ob)
    return ob


def lampe(force=1.0):
    g = vide("lampe")
    tour("pied", arrondir([(0, 0, 0), (0.36, 0, 0.012), (0.36, 0.055, 0.018), (0.03, 0.062, 0.01),
                            (0.017, 0.072, 0.02), (0.017, 1.16, 0)], 12), ALU, parent=g)
    tour("collier", arrondir([(0, 1.12, 0), (0.05, 1.12, 0.012), (0.085, 1.165, 0.02),
                               (0.085, 1.2, 0.006), (0, 1.2, 0)], 10), ALU, parent=g)
    R, zc = 0.4, 1.555
    prof = [(R * math.sin(a), zc - R * math.cos(a)) for a in
            [math.pi * (0.06 + 0.94 * k / 160) for k in range(161)]]
    tour("globe", prof, opale(force), parent=g)
    return g


def vase():
    g = vide("vase")
    ext = spline([(0.2, 0.0), (0.235, 0.012), (0.36, 0.13), (0.475, 0.33), (0.485, 0.53), (0.385, 0.73),
                  (0.215, 0.865), (0.137, 0.97), (0.13, 1.09), (0.168, 1.205)], 30)
    levre = [(0.168 - 0.011 + 0.011 * math.cos(a), 1.205 + 0.011 * math.sin(a))
             for a in [math.pi * k / 12 for k in range(1, 12)]]
    inte = [(0.146, 1.205), (0.112, 1.09), (0.118, 0.97), (0.19, 0.85), (0.34, 0.7), (0.4, 0.45), (0.2, 0.1), (0, 0.06)]
    prof = [(0, 0), *ext, *levre, *spline(inte, 12)]
    nb, n_ext = 30, len(ext)

    def cannelures(th, i):
        z = prof[i][1]
        if i == 0 or i > n_ext:
            return 1
        # Profondeur nulle au pied et au col, pleine sur la panse.
        h = min(1, max(0, (z - 0.015) / 0.14)) * min(1, max(0, (1.0 - z) / 0.3))
        h = h * h * (3 - 2 * h)
        return 1 - 0.05 * h * (1 - abs(math.sin(nb * th / 2)) ** 0.75)

    tour("corps", prof, BLEU, n=nb * 36, modul=cannelures, parent=g)
    return g


def tasse():
    g = vide("tasse")
    z0 = 0.05
    ext = arrondir([(0.17, z0, 0), (0.19, z0 + 0.0, 0.01), (0.2, z0 + 0.03, 0.02), (0.385, z0 + 0.1, 0.17),
                    (0.4, z0 + 0.46, 0.0)], 40)
    levre = [(0.385 + 0.015 * math.cos(a), z0 + 0.46 + 0.015 * math.sin(a))
             for a in [math.pi * k / 14 for k in range(1, 14)]]
    inte = arrondir([(0.37, z0 + 0.46, 0), (0.355, z0 + 0.13, 0.16), (0.0, z0 + 0.06, 0)], 40)
    tour("bol", [(0, z0 + 0.012), (0.16, z0 + 0.012), *ext, *levre], BLANC, parent=g)
    tour("interieur", [levre[-1], *inte], EMAIL, parent=g)

    # Anse : anneau dont les bouts s'arrêtent dans l'épaisseur de la paroi.
    def rayon(z):
        c = [(r, zz) for r, zz in ext if zz > z0 + 0.05]
        for (r0, a), (r1, b) in zip(c, c[1:]):
            if a <= z <= b:
                return r0 + (r1 - r0) * (z - a) / max(b - a, 1e-9)
        return 0.4

    cx, cz, R, rr = 0.462, z0 + 0.275, 0.15, 0.034

    def bout(sens):
        f = math.pi / 3
        while f < math.pi:
            x, z = cx + R * math.cos(f), cz + sens * R * math.sin(f)
            if x < rayon(z) + 0.006:
                break
            f += 0.004
        return sens * f

    f0, f1 = bout(-1), bout(1)
    verts, faces, n, m = [], [], 160, 64
    for i in range(n + 1):
        f = f0 + (f1 - f0) * i / n
        # L'anse s'évase en touchant la paroi, comme une vraie soudure de potier.
        s = min(1, min(i, n - i) / n * 8)
        ev = 1 + 0.4 * (1 - s) ** 2
        anneau = []
        for k in range(m):
            a = 2 * math.pi * k / m
            d = R + rr * 0.82 * ev * math.cos(a)
            anneau.append((cx + d * math.cos(f), rr * 1.12 * ev * math.sin(a), cz + d * math.sin(f)))
        if i in (0, n):
            # Le bout est projeté dans l'épaisseur de la paroi : jointure fermée partout.
            dedans = [(min(x, math.sqrt((rayon(z) - 0.014) ** 2 - y * y)), y, z) for x, y, z in anneau]
            verts += [*dedans, *anneau] if i == 0 else [*anneau, *dedans]
        else:
            verts += anneau
    for i in range(n + 2):
        for k in range(m):
            a, b = i * m + k, i * m + (k + 1) % m
            faces.append((a, b, b + m, a + m))
    maillage("anse", verts, faces, BLANC, g)

    sou = spline([(0.2, 0.0), (0.23, 0.004), (0.42, 0.026), (0.6, 0.072), (0.655, 0.098)], 24)
    lev = [(0.645 + 0.01 * math.cos(a), 0.1 + 0.01 * math.sin(a)) for a in [math.pi * k / 10 for k in range(0, 11)]]
    top = spline([(0.632, 0.098), (0.58, 0.085), (0.42, 0.052), (0.26, 0.05), (0.0, 0.05)], 20)
    tour("soucoupe", [(0, 0.004), *sou, *lev, *top], BLANC, parent=g)
    return g


# ---------------------------------------------------------------- lumière
def viser(ob, cible):
    from mathutils import Vector

    ob.rotation_euler = (Vector(cible) - ob.location).to_track_quat("-Z", "Y").to_euler()


def boite(nom, pos, cible, taille, puissance, couleur="#ffffff"):
    l = bpy.data.lights.new(nom, "AREA")
    l.shape = "RECTANGLE"
    l.size, l.size_y = taille
    l.energy = puissance
    l.color = lin(couleur)[:3]
    ob = bpy.data.objects.new(nom, l)
    ob.location = pos
    scene.collection.objects.link(ob)
    viser(ob, cible)
    return ob


def monde(couleur, force, reflets=None):
    """Ambiance ; reflets = force vue par les seuls reflets (donne de la matière à l'alu)."""
    w = bpy.data.worlds.new("monde")
    scene.world = w
    w.use_nodes = True
    nt = w.node_tree
    f = nt.nodes["Background"]
    f.inputs["Color"].default_value = lin(couleur)
    f.inputs["Strength"].default_value = force
    if reflets is None:
        return
    g = nt.nodes.new("ShaderNodeBackground")
    g.inputs["Strength"].default_value = reflets
    co = nt.nodes.new("ShaderNodeTexCoord")
    sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = lin("#5b6688")
    ramp.color_ramp.elements[1].color = lin("#eef2ff")
    ramp.color_ramp.elements[0].position = 0.05
    ramp.color_ramp.elements[1].position = 0.75
    nt.links.new(co.outputs["Generated"], sep.inputs["Vector"])
    nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], g.inputs["Color"])
    lp = nt.nodes.new("ShaderNodeLightPath")
    mix = nt.nodes.new("ShaderNodeMixShader")
    nt.links.new(lp.outputs["Is Glossy Ray"], mix.inputs[0])
    nt.links.new(f.outputs[0], mix.inputs[1])
    nt.links.new(g.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], nt.nodes["World Output"].inputs["Surface"])


def camera(pos, cible, focale):
    c = bpy.data.cameras.new("cam")
    c.lens = focale
    ob = bpy.data.objects.new("cam", c)
    ob.location = pos
    scene.collection.objects.link(ob)
    viser(ob, cible)
    scene.camera = ob
    return ob


# ---------------------------------------------------------------- vues
r = scene.render
r.engine = "CYCLES"
c = scene.cycles
c.device = "CPU"
c.samples = echantillons
c.use_denoising = True
c.denoiser = "OPENIMAGEDENOISE"
c.denoising_use_gpu = False
c.max_bounces = 8
c.film_exposure = 1
r.threads_mode = "FIXED"
r.threads = 7
r.image_settings.file_format = "PNG"
r.image_settings.color_mode = "RGBA"
r.image_settings.color_depth = "16"
r.resolution_percentage = echelle
scene.view_settings.view_transform = "Standard"

if vue.startswith("bandeau"):
    sys.dont_write_bytecode = True
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from decor import composer

    composer(globals())
else:
    nom = vue
    ob = {"lampe": lampe, "vase": vase, "tasse": tasse}[nom]()
    H = {"lampe": 1.955, "vase": 1.216, "tasse": 0.52}[nom]
    L = {"lampe": 0.8, "vase": 0.97, "tasse": 1.31}[nom]
    r.film_transparent = True
    monde("#cfdcff", 0.22, 0.75 if nom == "lampe" else 0.3)
    k = max(H, L)
    mi = (0, 0, H / 2)
    boite("cle", (-2.5 * k, -1.5 * k, H / 2 + 1.9 * k), mi, (1.8 * k, 1.8 * k), 105 * k * k, "#fff8ef")
    boite("appoint", (2.4 * k, -1.6 * k, H / 2 + 0.5 * k), mi, (1.2 * k, 2.2 * k), 14 * k * k, "#dfe8ff")
    boite("contre-g", (-1.7 * k, 1.7 * k, H / 2 + 0.7 * k), mi, (0.5 * k, 2.4 * k), 55 * k * k, "#d5f2ff")
    boite("contre-d", (1.7 * k, 1.5 * k, H / 2 + 0.9 * k), mi, (0.5 * k, 2.4 * k), 70 * k * k, "#e4dcff")
    # Rappel par-dessous : le pied de l'objet ne se fond pas dans le bleu marine.
    boite("rappel", (0.3 * k, -1.8 * k, H / 2 - 1.7 * k), mi, (2.2 * k, 1.0 * k), 13 * k * k, "#cfe4ff")
    if nom == "tasse":
        ob.rotation_euler[2] = math.radians(-28)
        dist, haut, r.resolution_x, r.resolution_y = 6.2, 2.7, 1400, 1000
        camera((0, -dist, H / 2 + haut), (0.03, 0, H / 2 - 0.02), 135)
    elif nom == "vase":
        camera((0, -7.2, H / 2 + 1.5), (0, 0, H / 2), 165)
        r.resolution_x, r.resolution_y = 1100, 1300
    else:
        camera((0, -9.0, H / 2 + 1.0), (0, 0, H / 2 - 0.01), 140)
        r.resolution_x, r.resolution_y = 900, 1500

r.filepath = sortie
bpy.ops.render.render(write_still=True)
print("OK", sortie)
