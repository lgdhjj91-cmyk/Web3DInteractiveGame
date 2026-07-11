import assert from "node:assert/strict";
import {
  ROOM_EDITABLE_ASSET_IDS,
  applyRoomLayoutOverrides,
  roomExitPosition,
  roomLayoutItems,
} from "./roomLayout.ts";

assert.deepEqual(ROOM_EDITABLE_ASSET_IDS, [
  "room-whiteboard",
  "room-wall-frame-left",
  "room-wall-frame-right",
  "room-photo-frame",
]);

assert.deepEqual(roomLayoutItems.map((item) => item.position), [
  [-3.42, 2.72, -0.14],
  [-2.95, 2.98, -2.3],
  [-1.88, 2.98, -2.3],
  [2.75, 2.55, -2.38],
]);
assert.deepEqual(roomLayoutItems.map((item) => item.scale), [1.2, 1.7, 1.7, 1]);
assert.equal(roomLayoutItems[0].rotationY, 7.853981633974483);
assert.ok(roomExitPosition[0] < -3.05, "the exit moves left from its old position");
assert.ok(roomExitPosition[0] >= -3.4, "the exit remains inside room movement bounds");

const resolved = applyRoomLayoutOverrides(roomLayoutItems, {
  "room-whiteboard": {
    position: [-2.5, 1.9, -2.3],
    rotationY: 0.1,
    scaleMultiplier: 1.2,
  },
});

assert.deepEqual(resolved[0].position, [-2.5, 1.9, -2.3]);
assert.equal(resolved[0].rotationY, 0.1);
assert.equal(resolved[0].scale, 1.44);
assert.deepEqual(resolved[1], roomLayoutItems[1], "an item without an override remains authored");
