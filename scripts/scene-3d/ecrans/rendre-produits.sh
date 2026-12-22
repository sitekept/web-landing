#!/bin/sh
# Rend les produits, les deux décors et les deux jardins du site vitrine en pleine qualité, l'un après l'autre (CPU).
set -e
cd "$(dirname "$0")"
B=/Applications/Blender.app/Contents/MacOS/Blender
for v in ${*:-lampe vase tasse bandeau bandeau-appli jardin jardin-appli}; do
  case $v in jardin*) f=jardin.py ;; *) f=produits.py ;; esac
  "$B" -b --python-exit-code 1 -P $f -- "$v" "$PWD/rendus/$v.png" 128 100 2>&1 | grep -E "Error|OK|line "
done
