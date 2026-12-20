"use client";

/**
 * LA SCÈNE 3D IRA ICI. Rien n'y est dessiné pour l'instant.
 *
 * Ce fichier est chargé à part (`dynamic`, navigateur seulement) par
 * `scene-slot.tsx` : `three` et `@react-three/fiber` n'entreront donc jamais
 * dans le premier chargement. Branchement détaillé dans PLAN-REFONTE.md :
 *
 *   export default function Scene() {
 *     useEffect(() => subscribeToScroll(() => {}), []);
 *     return (
 *       <Canvas dpr={[1, 1.5]} frameloop="demand">
 *         <Thread /> // lit getScrollSnapshot() dans useFrame
 *       </Canvas>
 *     );
 *   }
 */
export default function Scene() {
  return null;
}
