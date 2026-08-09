import assert from "node:assert/strict";
import { Quaternion, Vector3 } from "three";
import { createSurfacePlacement } from "./stickerPlacementMath.ts";

function transformedPlaneNormal(quaternionTuple) {
  return new Vector3(0, 0, 1).applyQuaternion(new Quaternion(...quaternionTuple));
}

const ground = createSurfacePlacement([2, 0, 3], [0, 1, 0]);
assert.ok(ground.position[1] > 0, "ground stickers are offset upward to avoid z-fighting");
assert.ok(transformedPlaneNormal(ground.quaternion).distanceTo(new Vector3(0, 1, 0)) < 1e-6, "ground stickers lie flat");

const wall = createSurfacePlacement([4, 1.5, -2], [1, 0, 0]);
assert.ok(wall.position[0] > 4, "wall stickers are offset out from the wall");
assert.ok(transformedPlaneNormal(wall.quaternion).distanceTo(new Vector3(1, 0, 0)) < 1e-6, "wall stickers face away from the wall");

for (const tuple of [ground.position, ground.quaternion, wall.position, wall.quaternion]) {
  assert.ok(tuple.every(Number.isFinite), "surface transforms contain only finite values");
}
