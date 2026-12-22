import type { Device } from "../../devices";
import type { Place } from "../world";

/** Pose un appareil à sa place, avec un décalage et une rotation en plus. */
export function placeDevice(
  device: Device,
  { at, scale, turn }: Place,
  { lift = 0, spin = 0, size = 1 } = {}
) {
  device.object.visible = size > 0.001;
  device.object.position.set(at[0], at[1] + lift, at[2]);
  device.object.rotation.set(0, turn + spin, 0);
  device.object.scale.setScalar(scale * size);
}
