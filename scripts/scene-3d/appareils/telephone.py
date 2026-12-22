"""Téléphone : 2,75 de haut, écran 9:19,5, dos alu et module photo en pastille."""

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from geometrie import *  # noqa: E402,F403

alu, noir, verre = Maille("alu"), Maille("noir"), Maille("verre")
ecran, lisere = Maille("ecran"), Maille("lisere")

LEVRE, JEU, BORD_NOIR = 0.018, 0.004, 0.032
MARGE = LEVRE + JEU + BORD_NOIR
H = 2.75
L = (H - 2 * MARGE) * 9 / 19.5 + 2 * MARGE
DOS, RAINURE, HR = -0.126, -0.030, 0.007
AR = (0.056, 0.040)
N_COIN = 20
COIN = 0.33
E = 0.0025  # arête de la rainure (voir `coque`)

# Côtés droits du contour : 0 haut, 1 gauche, 2 bas, 3 droite (vu de face).
cote = lambda k: k * (N_COIN + 1) + N_COIN
HAUT, GAUCHE, BAS, DROITE = (cote(k) for k in range(4))
pts, plat = coque(alu, noir, verre, ecran, lisere, dict(
    largeur=L, hauteur=H, coin=COIN, n=N_COIN, levre=LEVRE, dessus=0.003, jeu=JEU,
    bord=BORD_NOIR, dos=DOS, rainure=RAINURE, hr=HR, av=0.014, ar=AR,
    saute=(GAUCHE, BAS, DROITE)))

# ------------------------------------------------------------ Flancs percés
ARETE = 0.002
Z1 = RAINURE - HR / 2 - E
Z0 = DOS + AR[1]
Z_MIL = (Z0 + Z1) / 2


def flanc(percages, demi, m):
    """Plaque d'un côté droit. Local : x le long du côté, y vers l'avant."""
    rect = [(-demi, Z0 - Z_MIL), (demi, Z0 - Z_MIL), (demi, Z1 - Z_MIL), (-demi, Z1 - Z_MIL)]
    alu.plaque(rect, 0.0, trous=[decale(p, ARETE) for p, _ in percages], m=m)
    for p, prof in percages:
        trou(alu, noir, p, prof, m, arete=ARETE)


# Colonnes de chaque matrice : images des axes locaux x, y, z.
M_DROITE = Matrix(((0, 0, 1, L / 2), (1, 0, 0, 0), (0, 1, 0, Z_MIL), (0, 0, 0, 1)))
M_GAUCHE = Matrix(((0, 0, -1, -L / 2), (-1, 0, 0, 0), (0, 1, 0, Z_MIL), (0, 0, 0, 1)))
M_BAS = Matrix(((1, 0, 0, 0), (0, 0, -1, -H / 2), (0, 1, 0, Z_MIL), (0, 0, 0, 1)))

EPAIS, FUITE = 0.027, 0.0026


def bouton(longueur, centre, m):
    forme = place(capsule(longueur, EPAIS, 7), centre, 0)
    alu.piece(forme, -0.016, 0.0115, 0, 0.006, m, n=4, fond=False)
    return decale(forme, FUITE), 0.009


demi_v, demi_h = H / 2 - COIN, L / 2 - COIN
flanc([bouton(0.30, 0.42, M_DROITE)], demi_v, M_DROITE)
flanc([bouton(0.52, -0.50, M_GAUCHE)], demi_v, M_GAUCHE)

prise = capsule(0.150, 0.036, 8)
sons = [place(cercle(0.0105, 16), 0.165 + i * 0.037, 0) for i in range(5)]
micro = place(cercle(0.0075, 14), -0.165, 0)
flanc([(prise, 0.05), *((s, 0.012) for s in sons), (micro, 0.012)], demi_h, M_BAS)
noir.piece(capsule(0.106, 0.009, 4), -0.05, -0.010, 0, 0.002, M_BAS, teinte=GRAPHITE, fond=False)

# ------------------------------------------------------------- Module photo
# Une pastille de verre sombre, fine et centrée (elle répond à la charnière de
# l'ordinateur), avec trois ronds de taille décroissante.
ARRIERE = Matrix(((-1, 0, 0, 0), (0, 1, 0, 0), (0, 0, -1, DOS), (0, 0, 0, 1)))
MW, MH, MARGE_M = 0.560, 0.180, 0.170
cx, cy = 0.0, H / 2 - MARGE_M - MH / 2
module = place(capsule(MW, MH, 20), cx, cy)
SAILLIE, REBORD = 0.016, 0.011
alu.balaye(module, [
    droit((0, 0), (0, SAILLIE - 0.008), (1, 0)),
    conge((0, SAILLIE - 0.008), (0, 0.008), (-0.008, 0), 5),
    droit((-0.008, SAILLIE), (-REBORD + 0.002, SAILLIE), (0, 1)),
    conge((-REBORD + 0.002, SAILLIE), (-0.002, 0), (0, -0.002), 2),
    droit((-REBORD, SAILLIE - 0.002), (-REBORD, SAILLIE - 0.008), (-1, 0)),
], ARRIERE)
Z_VERRE = SAILLIE - 0.004


def lentille(x, r):
    c = place(cercle(r, 40), x, cy)
    h = 0.007
    noir.balaye(c, [
        droit((0, Z_VERRE), (0, Z_VERRE + h - 0.003), (1, 0)),
        conge((0, Z_VERRE + h - 0.003), (0, 0.003), (-0.003, 0), 3),
        droit((-0.003, Z_VERRE + h), (-0.009, Z_VERRE + h), (0, 1)),
        conge((-0.009, Z_VERRE + h), (-0.002, 0), (0, -0.002), 2),
    ], ARRIERE, teinte=GRAPHITE)
    # Cône mat qui descend vers l'optique.
    ri = r * 0.56
    pente = (r - 0.011 - ri, 0.010)
    l = math.hypot(*pente)
    noir.balaye(c, [droit((-0.011, Z_VERRE + h - 0.002), (-(r - ri), Z_VERRE + h - 0.012),
                          (-pente[1] / l, pente[0] / l))], ARRIERE, teinte=CAVITE)
    # Optique bombée.
    fleche, anneaux = 0.010, 5
    rs = (ri * ri + fleche * fleche) / (2 * fleche)
    dome = []
    for i in range(anneaux):
        rr = ri * (1 - i / anneaux)
        dome.append((rr - r, Z_VERRE + h - 0.012 + math.sqrt(rs * rs - rr * rr) - (rs - fleche),
                     rr / rs, math.sqrt(1 - (rr / rs) ** 2)))
    noir.balaye(c, [dome], ARRIERE, teinte=LENTILLE)
    noir.plaque(place(cercle(ri / anneaux, 40), x, cy), dome[-1][1], m=ARRIERE, teinte=LENTILLE)


x0 = cx - MW / 2
positions = [(x0 + 0.090, 0.066), (x0 + 0.278, 0.050)]
for x, r in positions:
    lentille(x, r)
x_flash, r_flash = x0 + 0.440, 0.022
noir.balaye(place(cercle(r_flash, 32), x_flash, cy), [
    conge((0, Z_VERRE), (0, 0.003), (-0.003, 0), 3),
    conge((-0.003, Z_VERRE + 0.003), (-0.003, 0), (0, -0.003), 3),
], ARRIERE, teinte=GRAPHITE)
# Flash : une petite lentille bombée, une diode ambrée au centre.
r_l, r_d = r_flash - 0.005, 0.0062
bombe = lambda r: (r - r_l, Z_VERRE + 0.0006 + 0.0034 * (1 - (r / r_l) ** 2),
                   *(lambda p, l: (p / l, 1 / l))(0.0068 * r / r_l ** 2, math.hypot(0.0068 * r / r_l ** 2, 1)))
noir.balaye(place(cercle(r_l, 32), x_flash, cy), [[bombe(r_l), bombe(0.012), bombe(r_d)]], ARRIERE, teinte=FLASH)
noir.plaque(place(cercle(r_d, 32), x_flash, cy), bombe(r_d)[1], m=ARRIERE, teinte=DIODE)
noir.plaque(decale(module, -REBORD + 0.002), Z_VERRE, m=ARRIERE, teinte=VERRE_NOIR,
            trous=[place(cercle(r - 0.002, 40), x, cy) for x, r in positions]
            + [place(cercle(r_flash - 0.001, 32), x_flash, cy)])

# -------------------------------------------------------------- Plat du dos
repere = [(x * 0.20, y * 0.20) for x in range(-2, 3) for y in range(-6, 5)]
alu.plaque([(-x, y, -nx, ny) for x, y, nx, ny in reversed(plat)], 0.0,
           trous=[decale(module, -0.004)],
           boucles=[module, *(decale(module, d) for d in (0.008, 0.020, 0.040, 0.070, 0.110))],
           points=repere,
           m=ARRIERE)

ombres = {"alu": ombrage(alu, [noir], 0.12)}
exporte([alu, noir, verre, ecran, lisere], ombres, "telephone")
