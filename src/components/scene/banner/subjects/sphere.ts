import { Group } from "three";
import type { Subject } from "../types";

/** Page « IA et automatisation » : la sphère seule (voir `opening.ts`). */
export function createSphereAlone(): Subject {
  const spot = { at: [0, 0, 0], radius: 1 } as const;
  return {
    object: new Group(),
    target: { wide: [0, 0, 0], compact: [0, 0, 0] },
    turn: 0,
    tilt: 0,
    sphere: { wide: spot, compact: spot },
    wave: { wide: 1, compact: 0.8 },
    stays: true,
    async prepare() {},
    update() {},
    dispose() {},
  };
}
