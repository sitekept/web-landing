import {
  AddEquation,
  AdditiveBlending,
  Color,
  CustomBlending,
  MaxEquation,
  Mesh,
  OneFactor,
  OneMinusSrcColorFactor,
  SrcAlphaFactor,
  ZeroFactor,
  type Object3D,
  type ShaderMaterial,
} from "three";

/**
 * L'accueil dessine son propre fond ; ici le canvas est transparent, et c'est le
 * fond de la page qu'on voit autour de l'élément. Les lumières de l'accueil
 * s'ajoutent à un fond opaque : posées telles quelles, elles feraient des
 * rectangles sombres. Elles gardent leurs couleurs, mais n'écrivent plus
 * d'opacité : le navigateur les ajoute alors à la page.
 */
export function layOverPage(root: Object3D, page: Color) {
  root.traverse((child) => {
    if (!(child instanceof Mesh)) return;
    const material = child.material as ShaderMaterial;
    material.uniforms?.uBackdrop?.value.copy(page);

    if (material.blending === AdditiveBlending) {
      material.blending = CustomBlending;
      material.blendSrc = SrcAlphaFactor;
      material.blendDst = OneFactor;
    } else if (material.blendEquation === MaxEquation) subtractPage(material, page);
    else if (material.blendDst !== OneMinusSrcColorFactor) return;
    material.blendEquationAlpha = AddEquation;
    material.blendSrcAlpha = ZeroFactor;
    material.blendDstAlpha = OneFactor;
  });
}

/**
 * Le fil et les liens se mélangent au fond par maximum. Le fond n'est plus dans
 * le canvas : on n'y écrit que ce qui le dépasse.
 */
function subtractPage(material: ShaderMaterial, page: Color) {
  const [r, g, b] = page.clone().convertLinearToSRGB().toArray();
  const before = material.onBeforeCompile;
  material.onBeforeCompile = (shader, renderer) => {
    before.call(material, shader, renderer);
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <colorspace_fragment>",
      `#include <colorspace_fragment>
      gl_FragColor.rgb = max(gl_FragColor.rgb - vec3(${[r, g, b].map((v) => v.toFixed(5)).join(", ")}), 0.0);`
    );
  };
}
