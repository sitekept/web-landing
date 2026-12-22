#!/bin/sh
# Reconstruit les deux GLB : Blender (modélisation), puis Meshopt.
# Usage : sh scripts/scene-3d/appareils/construire.sh [ordinateur|telephone]
set -e
ici=$(cd "$(dirname "$0")" && pwd)
modeles="$ici/../../../public/scene/modeles"
blender=${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}
SORTIE=$(mktemp -d)
export SORTIE
mkdir -p "$modeles"
for nom in ${1:-ordinateur telephone}; do
  echo "== $nom"
  "$blender" -b --python-exit-code 1 -P "$ici/$nom.py" 2>&1 | grep -E "triangles|Error|error|Traceback|File \"" || true
  npx -y @gltf-transform/cli weld "$SORTIE/$nom-brut.glb" "$SORTIE/$nom-soude.glb" >/dev/null
  # Normales, positions et UV gardées précises : sinon les reflets se cassent.
  npx -y @gltf-transform/cli meshopt "$SORTIE/$nom-soude.glb" "$modeles/$nom.glb" \
    --level high --quantize-position 14 --quantize-normal 12 --quantize-texcoord 14 >/dev/null
  npx -y @gltf-transform/cli inspect "$modeles/$nom.glb" | sed -n '/MESHES/,/MATERIALS/p'
  npx -y @gltf-transform/cli validate "$modeles/$nom.glb" | head -20
  ls -l "$modeles/$nom.glb" | awk '{print $5 " octets"}'
done
rm -rf "$SORTIE"
