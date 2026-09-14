import { MathUtils, type Vector3 } from "three";

/** Shape the source cat in its authored world units, before skinning. */
export function shapeCatPoint(point: Vector3) {
  const head = MathUtils.smoothstep(point.x, 155, 215) * MathUtils.smoothstep(point.y, 195, 235);
  point.x = MathUtils.lerp(point.x, 210 + (point.x - 210) * 0.62, head);
  point.z *= MathUtils.lerp(1.08, 1.48, head);
  point.y = MathUtils.lerp(point.y, 265 + (point.y - 265) * 1.2, head);
  if (point.x < -175 && point.y > 230) point.z *= 1.35;
  return point;
}
