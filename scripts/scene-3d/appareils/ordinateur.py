"""Ordinateur de bureau : écran 5,1 x 3,1875 (16:10), pied à charnière."""

import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from geometrie import *  # noqa: E402,F403
from geometrie import _dedans  # noqa: E402

alu, noir, verre = Maille("alu"), Maille("noir"), Maille("verre")
ecran, lisere = Maille("ecran"), Maille("lisere")

# ------------------------------------------------------------------- Dalle
LEVRE, JEU, BORD_NOIR = 0.024, 0.005, 0.061
MARGE = LEVRE + JEU + BORD_NOIR
L, H = 5.1 + 2 * MARGE, 3.1875 + 2 * MARGE
DOS = -0.140
pts, plat = coque(alu, noir, verre, ecran, lisere, dict(
    largeur=L, hauteur=H, coin=0.27, n=22, levre=LEVRE, dessus=0.003, jeu=JEU,
    bord=BORD_NOIR, dos=DOS, rainure=-0.040, hr=0.011, av=0.018,
    ar=(0.085, 0.072)))

# Repère du dos : x vers la droite quand on regarde l'arrière, z vers soi.
ARRIERE = Matrix(((-1, 0, 0, 0), (0, 1, 0, 0), (0, 0, -1, DOS), (0, 0, 0, 1)))

# Aération : une rangée de fentes fines, sous la charnière.
Y_FENTES, PAS, N = -1.40, 0.062, 48
fente = capsule(0.018, 0.105, 3)
fentes = [place(fente, (i - (N - 1) / 2) * PAS, Y_FENTES) for i in range(N)]

# ----------------------------------------------------------------- Charnière
Y_CH, EP_PLATINE = -0.80, 0.034
platine = contour(0.90, 0.40, 0.15, 8)
platine = place(platine, 0, Y_CH)
alu.piece(platine, 0.0, EP_PLATINE, 0, 0.014, ARRIERE, n=5, fond=False,
          points=[(x * 0.08, Y_CH + y * 0.066) for x in range(-5, 6) for y in range(-2, 3)])

R = 0.088
Z_CH = EP_PLATINE + 0.022 + R  # distance au dos
# Axe X : le repère local (x, y, z) devient (profondeur, hauteur, largeur).


def axe_x(x):
    return Matrix(((0, 0, 1, x), (0, 1, 0, Y_CH), (-1, 0, 0, DOS - Z_CH), (0, 0, 0, 1)))


# Local x = -z monde décalé : le dos de la dalle est du côté des x négatifs.
DEMI, JOINT, OREILLE = 0.225, 0.010, 0.100
alu.piece(cercle(R, 40), -DEMI, DEMI, 0.008, 0.008, axe_x(0), n=3)
noir.piece(cercle(R - 0.014, 32), -DEMI - JOINT * 1.5, DEMI + JOINT * 1.5, 0, 0, axe_x(0),
           teinte=GRAPHITE, fond=False, dessus=False)
longueur = Z_CH + R + 0.01
oreille = place(capsule(longueur + R, 2 * R, 12), -(longueur + R) / 2 + R, 0)
for signe in (-1, 1):
    a, b = DEMI + JOINT, DEMI + JOINT + OREILLE
    alu.piece(oreille, *((a, b) if signe > 0 else (-b, -a)), 0.008, 0.008, axe_x(0), n=3)

# -------------------------------------------------------------------- Pied
Y_SOL = -H / 2 - 0.90
EP_SOCLE, EP_PATIN = 0.066, 0.012
Y_SOCLE = Y_SOL + EP_PATIN + EP_SOCLE
Z_PIED, Z_HAUT = -0.62, DOS - Z_CH


def au_sol(y, z):
    """Repère couché : le local z devient la hauteur."""
    return Matrix(((1, 0, 0, 0), (0, 0, 1, y), (0, -1, 0, z), (0, 0, 0, 1)))


def section(t):
    """Section horizontale du montant, t de 0 (socle) à 1 (charnière)."""
    s = t * t * (3 - 2 * t)
    largeur = 0.56 + (0.40 - 0.56) * (1 - (1 - t) ** 2.2)
    return largeur, 0.104, Z_PIED + (Z_HAUT - Z_PIED) * (0.35 * t + 0.65 * s)


JEU_PIED, PROF = 0.007, 0.030
lignes = []
NB = 14
for j in range(NB + 1):
    y = Y_SOCLE - PROF + (Y_CH - Y_SOCLE + PROF) * j / NB
    t = min(1.0, max(0.0, (y - Y_SOCLE) / (Y_CH - Y_SOCLE)))
    largeur, ep, z = section(t)
    lignes.append([Vector((px, y, z + pz)) for px, pz, _, _ in capsule(largeur, ep, 8)])
alu.grille(lignes)

SOCLE_Z = -0.36
socle = contour(1.80, 1.12, 0.48, 26)
M_SOCLE = au_sol(Y_SOCLE - EP_SOCLE, SOCLE_Z)
emprise = place(capsule(0.56 + 2 * JEU_PIED, 0.104 + 2 * JEU_PIED, 8), 0, SOCLE_Z - Z_PIED)
anneaux = [decale(emprise, 0.003 + d) for d in (0.02, 0.05, 0.10, 0.16, 0.20)]
alu.piece(socle, 0, EP_SOCLE, 0.012, 0.026, M_SOCLE, n=5, fond=True,
          trous=[decale(emprise, 0.003)], boucles=anneaux)
trou(alu, noir, emprise, PROF, au_sol(Y_SOCLE, SOCLE_Z))
noir.piece(decale(socle, -0.045), 0, EP_PATIN + 0.002, 0, 0, au_sol(Y_SOL, SOCLE_Z),
           teinte=CAOUTCHOUC, dessus=False)

# -------------------------------------------------------------- Plat du dos
# Percé des fentes ; des anneaux autour de la platine reçoivent son ombre.
anneaux = [decale(platine, d) for d in (0.0, 0.015, 0.04, 0.08, 0.14, 0.22)]
# Cadre des fentes, découpé au même pas que le semis : sans ces points, l'ombre
# du pied s'arrêterait net sur ses longs côtés et dessinerait une ligne.
PAS_S, Y_S, NX = 0.11, -1.295, 14
autour = ([(x * PAS_S, Y_S - 2 * PAS_S, 0, 0) for x in range(-NX, NX + 1)]
          + [(NX * PAS_S, Y_S - PAS_S, 0, 0)]
          + [(x * PAS_S, Y_S, 0, 0) for x in range(NX, -NX - 1, -1)]
          + [(-NX * PAS_S, Y_S - PAS_S, 0, 0)])
# Semis régulier : lâche sur le grand plat, serré sous la charnière et le pied.
repere = [(x * 0.36, y * 0.36) for x in range(-7, 8) for y in range(-4, 5)
          if not (abs(x * 0.36) < 1.75 and -1.6 < y * 0.36 < -0.3)]
repere += [(x * PAS_S, Y_S + y * PAS_S) for x in range(-9, 10) for y in range(1, 10)
           if not _dedans((x * PAS_S, Y_S + y * PAS_S), decale(platine, 0.235))]
# Sous les fentes, derrière le pied.
repere += [(x * PAS_S, Y_S - 2.45 * PAS_S) for x in range(-6, 7)]
alu.plaque([(-x, y, -nx, ny) for x, y, nx, ny in reversed(plat)], 0.0,
           trous=[decale(f, 0.003) for f in fentes],
           boucles=[*anneaux, autour], points=repere, m=ARRIERE)
for f in fentes:
    trou(alu, noir, f, 0.024, ARRIERE, n=1)

ombres = {"alu": ombrage(alu, [noir], 0.36)}
exporte([alu, noir, verre, ecran, lisere], ombres, "ordinateur")
