import { Quaternion, Vector3 } from "three";

const PLANE_NORMAL = new Vector3(0, 0, 1);
const SURFACE_OFFSET = 0.018;

export function createSurfacePlacement(
  pointTuple: readonly [number, number, number],
  normalTuple: readonly [number, number, number],
) {
  const point = new Vector3(...pointTuple);
  const normal = new Vector3(...normalTuple).normalize();
  const quaternion = new Quaternion().setFromUnitVectors(PLANE_NORMAL, normal);
  point.addScaledVector(normal, SURFACE_OFFSET);
  return {
    position: point.toArray() as [number, number, number],
    quaternion: quaternion.toArray() as [number, number, number, number],
  };
}
