import type { Vec3 } from "../types";

const runtimePlayerPosition: Vec3 = [0, 0, 3.6];

export function getRuntimePlayerPosition(): readonly [number, number, number] {
  return runtimePlayerPosition;
}

export function setRuntimePlayerPosition(x: number, y: number, z: number): void {
  runtimePlayerPosition[0] = x;
  runtimePlayerPosition[1] = y;
  runtimePlayerPosition[2] = z;
}
