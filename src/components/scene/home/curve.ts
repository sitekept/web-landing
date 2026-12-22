import { Color, Mesh, ShaderMaterial } from "three";

/**
 * La courbe. Les deux images du tableau de bord ne diffèrent que par elle : on
 * découvre l'image complète de gauche à droite, au ras de l'écran.
 */
export function createReveal(source: Mesh) {
  const uniforms = {
    uImage: { value: null as unknown },
    uReveal: { value: 0 },
    uTip: { value: new Color("#43eda0") },
  };
  const material = new ShaderMaterial({
    name: "courbe",
    uniforms,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -4,
    toneMapped: false,
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = vec2(uv.x, 1.0 - uv.y);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uImage;
      uniform float uReveal;
      varying vec2 vUv;
      void main() {
        float shown = smoothstep(uReveal, uReveal - 0.02, vUv.x);
        if (shown <= 0.0) discard;
        gl_FragColor = vec4(texture2D(uImage, vUv).rgb, shown);
        #include <colorspace_fragment>
      }
    `,
  });
  const mesh = new Mesh(source.geometry, material);
  mesh.name = "courbe";
  return { mesh, uniforms, material };
}
