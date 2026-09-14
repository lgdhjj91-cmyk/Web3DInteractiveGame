import assert from "node:assert/strict";
import { TOWN_MOVEMENT_BOUNDS, TOWN_OUTER_GROUND_RADIUS } from "./townLayout.ts";

assert.deepEqual(TOWN_MOVEMENT_BOUNDS, { minX: -84, maxX: 64, minZ: -48, maxZ: 108 }, "empty building space extends 30 units beyond each old walking boundary");
for (const x of [TOWN_MOVEMENT_BOUNDS.minX, TOWN_MOVEMENT_BOUNDS.maxX]) {
  for (const z of [TOWN_MOVEMENT_BOUNDS.minZ, TOWN_MOVEMENT_BOUNDS.maxZ]) {
    assert.ok(Math.hypot(x, z) < TOWN_OUTER_GROUND_RADIUS * Math.cos(Math.PI / 12), "every walkable corner remains inside the 12-sided grass ground");
  }
}

