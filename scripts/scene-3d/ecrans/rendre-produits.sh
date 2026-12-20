#!/bin/sh
# Rend les produits et les deux décors en pleine qualité, l'un après l'autre (CPU).
set -e
cd "$(dirname "$0")"
B=/Applications/Blender.app/Contents/MacOS/Blender
for v in ${*:-lampe vase tasse bandeau bandeau-appli}; do
  "$B" -b --python-exit-code 1 -P produits.py -- "$v" "$PWD/rendus/$v.png" 128 100 2>&1 | grep -E "Error|OK|line "
done
