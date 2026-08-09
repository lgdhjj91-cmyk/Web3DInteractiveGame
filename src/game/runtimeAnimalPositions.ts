import type { Vec3 } from "../types";

const runtimeAnimalPositions = new Map<string, Vec3>();

export function setRuntimeAnimalPosition(id: string, x: number, y: number, z: number) {
  runtimeAnimalPositions.set(id, [x, y, z]);
}

export function getRuntimeAnimalPosition(id: string): Vec3 | undefined {
  const position = runtimeAnimalPositions.get(id);
  return position ? [...position] : undefined;
}

export function removeRuntimeAnimalPosition(id: string) {
  runtimeAnimalPositions.delete(id);
}

export function clearRuntimeAnimalPositions() {
  runtimeAnimalPositions.clear();
}
