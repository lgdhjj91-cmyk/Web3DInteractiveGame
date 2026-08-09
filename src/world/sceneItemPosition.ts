import type { Vec3 } from "../types.ts";

export function positionOnGroundDrag(pointer: Vec3, offset: Vec3, currentY: number): Vec3 {
  return [round(pointer[0] + offset[0]), round(currentY), round(pointer[2] + offset[2])];
}

function round(value: number) {
  return Math.round(value * 1000) / 1000;
}
