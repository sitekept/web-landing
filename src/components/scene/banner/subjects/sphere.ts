import { Vector3 } from "three";
import { createSphereRig } from "../../home/sphere-rig";
import { createBackdrop } from "../../sphere";
import type { BannerStage, Subject } from "../types";

/** Intensité de la parole : elle murmure. */
const TALK = 0.35;

/** Page « IA et automatisation » : la sphère seule. */
export function createSphereAlone({ quality, page }: BannerStage): Subject {
  // Jamais dessiné : seules ses couleurs servent, au verre de la sphère.
  const backdrop = createBackdrop();
  for (const { value } of [backdrop.uniforms.uBase, backdrop.uniforms.uHalo, backdrop.uniforms.uEdge])
    value.copy(page);
  const sphere = createSphereRig(quality, backdrop);
  const position = new Vector3();

  return {
    object: sphere.object,
    target: { wide: [0, 0, 0], compact: [0, 0, 0] },
    turn: 0,
    tilt: 0,
    still: true,
    async prepare() {},
    update({ time, turn }) {
      position.setY(0.035 * Math.sin(time * 0.8));
      sphere.set({ position, scale: 1, turn, time, talk: TALK });
    },
    beforeDraw: sphere.prepare,
    dispose() {
      sphere.dispose();
      backdrop.dispose();
    },
  };
}
