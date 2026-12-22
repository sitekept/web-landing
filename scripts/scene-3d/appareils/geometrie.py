"""Outils de modélisation communs à l'ordinateur et au téléphone.

Repère de travail : celui de Three.js (X à droite, Y en haut, Z vers le
spectateur). L'export se fait donc sans conversion d'axes.

Chaque forme est un contour 2D balayé le long d'un profil. Les normales sont
calculées à partir des courbes exactes, pas du maillage : les reflets restent
lisses avec peu de triangles.
"""

import math
import os

import bpy
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from mathutils.geometry import delaunay_2d_cdt

# Les UV de l'alu couvrent 20 unités de scène, pour rester entre 0 et 1.
UV_ETENDUE = 20.0
# Nuancier du maillage « noir » : une pastille par matière (voir materials.ts).
BORD, CAVITE, VERRE_NOIR, GRAPHITE, LENTILLE, FLASH, CAOUTCHOUC, DIODE = range(8)


# --------------------------------------------------------------- Courbes 2D


def _quart(n, k=1.0, fin=2000):
    """Quart de tour de rayon 1, à courbure progressive (k=1) ou en cercle (k=0).

    Renvoie n+1 triplets (avance, montée, angle). Avec k=1 la courbure part de
    zéro : aucune cassure de reflet entre le plat et l'arrondi.
    """
    angle = lambda t: math.pi / 2 * (t - k * math.sin(2 * math.pi * t) / (2 * math.pi))
    xs, ys = [0.0], [0.0]
    for i in range(fin):
        a = angle((i + 0.5) / fin)
        xs.append(xs[-1] + math.cos(a))
        ys.append(ys[-1] + math.sin(a))
    fx, fy = xs[-1], ys[-1]
    # Points serrés là où la courbe tourne : flèche égale entre deux points.
    cumul = [0.0]
    for i in range(fin):
        cumul.append(cumul[-1] + math.sqrt(max(angle((i + 1) / fin) - angle(i / fin), 0)))
    res, j = [], 0
    for i in range(n + 1):
        while j < fin and cumul[j] < cumul[-1] * i / n:
            j += 1
        res.append((xs[j] / fx, ys[j] / fy, angle(j / fin)))
    res[0] = (0.0, 0.0, 0.0)
    res[-1] = (1.0, 1.0, math.pi / 2)
    return res


def contour(largeur, hauteur, coin, n, k=1.0):
    """Rectangle à coins arrondis, sens direct. Points (x, y, nx, ny).

    `coin` est l'étendue du coin ; les côtés droits vont d'un coin au suivant.
    """
    quart = _quart(n, k)
    w, h = largeur / 2, hauteur / 2
    departs = [(w, h - coin), (-w + coin, h), (-w, -h + coin), (w - coin, -h)]
    pts = []
    for c, (x0, y0) in enumerate(departs):
        ca, sa = [(1, 0), (0, 1), (-1, 0), (0, -1)][c]
        for avance, montee, a in quart:
            lx, ly = -montee * coin, avance * coin
            nx, ny = math.cos(a), math.sin(a)
            pts.append((x0 + lx * ca - ly * sa, y0 + lx * sa + ly * ca,
                        nx * ca - ny * sa, nx * sa + ny * ca))
    return pts


def capsule(longueur, hauteur, n):
    """Pastille horizontale (ou verticale si hauteur > longueur)."""
    r = min(longueur, hauteur) / 2
    pts = contour(longueur, hauteur, r, n, k=0.0)
    return _sans_doublon(pts)


def cercle(r, n):
    return [(r * math.cos(a), r * math.sin(a), math.cos(a), math.sin(a))
            for a in (2 * math.pi * i / n for i in range(n))]


def _sans_doublon(pts):
    res = []
    for p in pts:
        if not res or math.dist(p[:2], res[-1][:2]) > 1e-6:
            res.append(p)
    if math.dist(res[0][:2], res[-1][:2]) < 1e-6:
        res.pop()
    return res


def decale(pts, d):
    return [(x + d * nx, y + d * ny, nx, ny) for x, y, nx, ny in pts]


def place(pts, dx, dy):
    return [(x + dx, y + dy, nx, ny) for x, y, nx, ny in pts]


# ----------------------------------------------------------------- Profils
# Un profil est une liste de tronçons ; un tronçon, une liste de points
# (d, z, nd, nz) : écart au contour, hauteur, normale. Vif entre tronçons si
# les normales diffèrent, lisse sinon.


def droit(a, b, n):
    return [(*a, *n), (*b, *n)]


def conge(a, u, v, n, k=1.0, creux=False):
    """Arrondi qui part de `a` selon le vecteur `u` et finit selon `v`."""
    res = []
    for av, mo, t in _quart(n, k):
        p = (a[0] + u[0] * av + v[0] * mo, a[1] + u[1] * av + v[1] * mo)
        lu, lv = math.hypot(*u), math.hypot(*v)
        du, dv = (u[0] / lu, u[1] / lu), (v[0] / lv, v[1] / lv)
        cu, cv = lv * math.sin(t), lu * math.cos(t)
        nd, nz = du[0] * cu - dv[0] * cv, du[1] * cu - dv[1] * cv
        l = math.hypot(nd, nz) * (-1 if creux else 1)
        res.append((*p, nd / l, nz / l))
    return res


# ------------------------------------------------------------- Constructeur


class Maille:
    """Un maillage en cours de construction (un appel de dessin)."""

    def __init__(self, nom):
        self.nom = nom
        self.pos, self.nor, self.uv, self.tri = [], [], [], []
        self.fonce = []  # assombrit à la main le fond des trous et rainures
        self.teneur = 1.0

    def sommet(self, p, n, uv, m):
        self.pos.append(m @ Vector(p))
        self.nor.append((m.to_3x3() @ Vector(n)).normalized())
        self.uv.append(uv)
        self.fonce.append(self.teneur)
        return len(self.pos) - 1

    def triangle(self, a, b, c):
        """Ajoute un triangle, tourné du côté de ses normales."""
        pa, pb, pc = self.pos[a], self.pos[b], self.pos[c]
        g = (pb - pa).cross(pc - pa)
        if g.length < 1e-10:
            return
        if g.dot(self.nor[a] + self.nor[b] + self.nor[c]) < 0:
            b, c = c, b
        self.tri.append((a, b, c))

    def _uv(self, u, v, teinte):
        if teinte is not None:
            return ((teinte + 0.5) / 8, 0.5)
        return (u / UV_ETENDUE + 0.5, v / UV_ETENDUE + 0.5)

    def balaye(self, pts, profil, m=Matrix(), teinte=None, saute=None, v0=0.0, fonce=None):
        """Balaye le contour fermé `pts` le long du profil.

        `saute(i, t)` : vrai pour laisser ouvert le côté i du tronçon t (une
        plaque percée le remplace).
        """
        s = [0.0]
        for i in range(len(pts)):
            a, b = pts[i], pts[(i + 1) % len(pts)]
            s.append(s[-1] + math.dist(a[:2], b[:2]))
        v = v0
        for t, troncon in enumerate(profil):
            lignes = []
            for j, (d, z, nd, nz) in enumerate(troncon):
                self.teneur = fonce(t, j) if fonce else 1.0
                if j:
                    v += math.dist(troncon[j - 1][:2], (d, z))
                lignes.append([
                    self.sommet((x + d * nx, y + d * ny, z), (nx * nd, ny * nd, nz),
                                self._uv(s[i] - s[-1] / 2, v, teinte), m)
                    for i, (x, y, nx, ny) in enumerate([*pts, pts[0]])])
            self.teneur = 1.0
            for a, b in zip(lignes, lignes[1:]):
                for i in range(len(pts)):
                    if saute and saute(i, t):
                        continue
                    self.triangle(a[i], b[i], b[i + 1])
                    self.triangle(a[i], b[i + 1], a[i + 1])

    def plaque(self, pts, z=0.0, trous=(), boucles=(), points=(), m=Matrix(),
               teinte=None, sens=1, uv=None):
        """Face plane percée. `boucles` et `points` : sommets en plus, pour
        que l'ombrage de contact ait où se poser."""
        co, aretes, bords = [], [], []
        for b in [pts, *trous, *boucles]:
            d = len(co)
            co += [(p[0], p[1]) for p in b]
            aretes += [(d + i, d + (i + 1) % len(b)) for i in range(len(b))]
            bords.append([(p[0], p[1]) for p in b])
        co += [p for p in points
               if _dedans(p, bords[0]) and not any(_dedans(p, t) for t in bords[1:1 + len(trous)])]
        vs, _, faces, orig, _, _ = delaunay_2d_cdt(
            [Vector(c) for c in co], aretes, [], 1, 1e-7, True)
        assert all(orig), f"{self.nom} : contours qui se croisent"
        ids = []
        for o in orig:
            x, y = co[o[0]]
            ids.append(self.sommet((x, y, z), (0, 0, sens),
                                   uv(x, y) if uv else self._uv(x, y, teinte), m))
        for f in faces:
            cx = sum(vs[i][0] for i in f) / 3
            cy = sum(vs[i][1] for i in f) / 3
            if _dedans((cx, cy), bords[0]) and not any(_dedans((cx, cy), t) for t in bords[1:1 + len(trous)]):
                self.triangle(*(ids[i] for i in f))

    def piece(self, pts, bas, haut, r_bas, r_haut, m=Matrix(), teinte=None,
              n=4, fond=True, dessus=True, **plaque):
        """Volume plein : contour extrudé de `bas` à `haut`, arêtes arrondies."""
        profil = []
        if r_haut:
            profil.append(conge((-r_haut, haut), (r_haut, 0), (0, -r_haut), n))
        profil.append(droit((0, haut - r_haut), (0, bas + r_bas), (1, 0)))
        if r_bas:
            profil.append(conge((0, bas + r_bas), (0, -r_bas), (-r_bas, 0), n))
        self.balaye(pts, profil, m, teinte)
        if dessus:
            self.plaque(decale(pts, -r_haut), haut, m=m, teinte=teinte, **plaque)
        if fond:
            self.plaque(decale(pts, -r_bas), bas, m=m, teinte=teinte, sens=-1)

    def grille(self, lignes, teinte=None, uvs=None):
        """Surface à partir de lignes fermées de points 3D, normales calculées."""
        n, r = len(lignes[0]), len(lignes)
        centre = [sum(l, Vector()) / n for l in lignes]
        ids = []
        for j, l in enumerate(lignes):
            s, ligne = 0.0, []
            for i in range(n + 1):
                p = l[i % n]
                if i:
                    s += (p - l[i - 1]).length
                tu = l[(i + 1) % n] - l[(i - 1) % n]
                tv = lignes[min(j + 1, r - 1)][i % n] - lignes[max(j - 1, 0)][i % n]
                nn = tu.cross(tv).normalized()
                if nn.dot(p - centre[j]) < 0:
                    nn = -nn
                # Fibres en travers, comme sur le dos de la dalle.
                ligne.append(self.sommet(p, nn, self._uv(s, p.y, teinte), Matrix()))
            ids.append(ligne)
        for a, b in zip(ids, ids[1:]):
            for i in range(n):
                self.triangle(a[i], b[i], b[i + 1])
                self.triangle(a[i], b[i + 1], a[i + 1])


def _dedans(p, poly):
    x, y = p
    res, j = False, len(poly) - 1
    for i in range(len(poly)):
        xi, yi = poly[i][0], poly[i][1]
        xj, yj = poly[j][0], poly[j][1]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            res = not res
        j = i
    return res


def trou(maille, noir, pts, profondeur, m, arete=0.003, fond=CAVITE, n=2):
    """Parois d'un perçage fait dans une plaque (arête adoucie + fond noir).

    `pts` : le perçage au fond ; le contour à découper dans la plaque est
    `decale(pts, arete)`."""
    maille.balaye(pts, [
        conge((arete, 0), (-arete, 0), (0, -arete), n),
        droit((0, -arete), (0, -profondeur), (-1, 0)),
    ], m, fonce=lambda t, j: ((0.7, 0.2)[min(j, 1)], (0.14, 0.02)[min(j, 1)])[t])
    noir.plaque(decale(pts, 0.002), -profondeur + 0.001, m=m, teinte=fond)


# ------------------------------------------------------- Coque des appareils


def coque(alu, noir, verre, ecran, lisere, c):
    """Coque, façade, verre, écran et liseré : identiques sur les deux objets.

    `c` : largeur, hauteur, coin, n, levre, jeu, bord, dos, rainure (z), hr
    (hauteur de rainure), av (rayon avant), ar (recul, hauteur du congé
    arrière), saute. L'écran est dans le plan z = 0.
    Renvoie le contour du plat arrière et l'ordonnée v du flanc arrière.
    """
    pts = contour(c["largeur"], c["hauteur"], c["coin"], c["n"])
    L, zl, e = c["levre"], c["dessus"], 0.0025
    av, (ra, rb) = c["av"], c["ar"]
    zh, zb = c["rainure"] + c["hr"] / 2, c["rainure"] - c["hr"] / 2
    fond = 0.014
    profil = [
        droit((-L, -0.03), (-L, zl - e), (-1, 0)),
        conge((-L, zl - e), (0, e), (e, 0), 2),
        droit((-L + e, zl), (-av, zl), (0, 1)),
        conge((-av, zl), (av, 0), (0, -av), 5),
        droit((0, zl - av), (0, zh + e), (1, 0)),
        conge((0, zh + e), (0, -e), (-e, 0), 2),
        droit((-e, zh), (-fond, zh), (0, -1)),
        droit((-fond, zb), (-e, zb), (0, 1)),
        conge((-e, zb), (e, 0), (0, -e), 2),
        droit((0, zb - e), (0, c["dos"] + rb), (1, 0)),
        conge((0, c["dos"] + rb), (0, -rb), (-ra, 0), 8),
    ]
    FLANC = 9
    saute = c.get("saute", ())
    alu.balaye(pts, profil, saute=lambda i, t: t == FLANC and i in saute,
               fonce=lambda t, j: {0: (0.1, 0.6)[min(j, 1)], 6: (0.3, 0.05)[min(j, 1)],
                                   7: (0.05, 0.3)[min(j, 1)]}.get(t, 1.0))

    # Fond de la rainure et du jeu autour du verre.
    noir.balaye(pts, [droit((-fond + 0.001, zh + 0.002), (-fond + 0.001, zb - 0.002), (1, 0))],
                teinte=CAVITE)
    noir.balaye(pts, [droit((-L + 0.002, -0.022), (-L - c["jeu"] - 0.004, -0.022), (0, 1))],
                teinte=CAVITE)

    # Façade noire : un cadre, l'écran passe par-dessus son bord intérieur.
    f = L + c["jeu"]
    interieur = f + c["bord"]
    r = 0.004
    noir.balaye(pts, [
        droit((-f, -0.024), (-f, -0.003 - r), (1, 0)),
        conge((-f, -0.003 - r), (0, r), (-r, 0), 2),
        droit((-f - r, -0.003), (-interieur - 0.012, -0.003), (0, 1)),
    ], teinte=BORD)

    # Verre : plat, bord adouci qui accroche la lumière.
    rv = 0.010
    verre.balaye(pts, [conge((-f, 0.0045 - rv), (0, rv), (-rv, 0), 3)], teinte=0)
    verre.plaque(decale(pts, -f - rv), 0.0045, teinte=0)

    # Écran : UV pleines, v vers le haut (convention des textures de Three.js).
    lw, lh = c["largeur"] - 2 * interieur, c["hauteur"] - 2 * interieur
    ecran.plaque(decale(pts, -interieur), 0.0,
                 uv=lambda x, y: (x / lw + 0.5, 1 - (y / lh + 0.5)))

    # Liseré : un ruban de lumière au fond de la rainure. Le halo, lui, est
    # calculé à l'écran (voir glow.ts).
    ids = [[lisere.sommet((x - 0.0035 * nx, y - 0.0035 * ny, z), (nx, ny, 0), (0, 0), Matrix())
            for x, y, nx, ny in [*pts, pts[0]]] for z in (zh + 0.001, zb - 0.001)]
    for i in range(len(pts)):
        lisere.triangle(ids[0][i], ids[1][i], ids[1][i + 1])
        lisere.triangle(ids[0][i], ids[1][i + 1], ids[0][i + 1])
    return pts, decale(pts, -ra)


# ------------------------------------------------- Ombrage de contact, export


def ombrage(alu, autres, portee, rayons=400):
    """Occlusion ambiante par sommet (lancer de rayons), de 0 à 1."""
    pos, tri = list(alu.pos), list(alu.tri)
    for a in autres:
        d = len(pos)
        pos += a.pos
        tri += [tuple(i + d for i in t) for t in a.tri]
    arbre = BVHTree.FromPolygons(pos, tri)
    # Directions en spirale, réparties selon le cosinus.
    dirs = []
    for i in range(rayons):
        r = math.sqrt((i + 0.5) / rayons)
        a = i * 2.399963
        dirs.append((r * math.cos(a), r * math.sin(a), math.sqrt(1 - r * r)))
    cache, res = {}, []
    for p, n, fonce in zip(alu.pos, alu.nor, alu.fonce):
        cle = tuple(round(v, 5) for v in (*p, *n))
        if cle not in cache:
            t = n.orthogonal().normalized()
            b = n.cross(t)
            o = p + n * 0.0012
            ferme = 0.0
            for x, y, z in dirs:
                touche = arbre.ray_cast(o, t * x + b * y + n * z, portee)
                if touche[0] is not None:
                    ferme += (1 - touche[3] / portee) ** 1.5
            # Franc au loin : un plat dégagé vaut exactement 1, sans grain.
            cache[cle] = min(1.0, 1.03 - ferme / rayons)
        res.append(min(cache[cle], fonce) if fonce < 1 else cache[cle])
    return res


def exporte(mailles, ombres, nom):
    """Crée les objets Blender, garde la source .blend et écrit le GLB brut."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    dossier = os.path.dirname(os.path.abspath(__file__))
    total = 0
    for ma in mailles:
        me = bpy.data.meshes.new(ma.nom)
        me.from_pydata(ma.pos, [], ma.tri)
        assert not me.validate(verbose=True), f"{ma.nom} : maillage invalide"
        uv = me.uv_layers.new(name="UVMap")
        for boucle in me.loops:
            uv.data[boucle.index].uv = ma.uv[boucle.vertex_index]
        if ma.nom in ombres:
            col = me.color_attributes.new("ombrage", "FLOAT_COLOR", "POINT")
            for i, o in enumerate(ombres[ma.nom]):
                col.data[i].color = (o, o, o, 1)
        me.shade_smooth()
        me.normals_split_custom_set_from_vertices(ma.nor)
        me.materials.append(bpy.data.materials.new(ma.nom))
        bpy.context.scene.collection.objects.link(bpy.data.objects.new(ma.nom, me))
        total += len(ma.tri)
        print(f"  {ma.nom:8} {len(ma.tri):6} triangles")
    print(f"  total    {total:6} triangles")
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(dossier, f"{nom}.blend"), compress=True)
    bpy.ops.export_scene.gltf(
        filepath=os.path.join(os.environ["SORTIE"], f"{nom}-brut.glb"),
        export_format="GLB", export_yup=False, export_normals=True,
        export_texcoords=True, export_materials="EXPORT",
        export_vertex_color="ACTIVE", export_all_vertex_colors=False,
        export_animations=False)
