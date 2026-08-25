import assert from "node:assert/strict";
import { getInteriorExitAdminTransform } from "./interiorExitLayout.ts";
import { getInteriorNpcAdminTransform } from "./interiorNpcLayout.ts";
import { roomExitPosition } from "./roomLayout.ts";

assert.deepEqual(getInteriorExitAdminTransform("music-shop-exit", {}), {
  position: [1.7, 0.2, -3.5],
  rotationY: 0,
  scaleMultiplier: 1,
});
assert.deepEqual(getInteriorNpcAdminTransform("music-shop-streamer", {}), {
  position: [1, 0.2, -0.5],
  rotationY: Math.PI / 4,
  scaleMultiplier: 1.6,
});
assert.deepEqual(getInteriorNpcAdminTransform("flower-shop-farmer", {}), {
  position: [-0.5, 0.2, -1.35],
  rotationY: 0,
  scaleMultiplier: 1.6,
});
assert.deepEqual(getInteriorNpcAdminTransform("coffee-shop-chef", {}), {
  position: [-1.5, 0.2, -1],
  rotationY: 0,
  scaleMultiplier: 1.6,
});
assert.deepEqual(getInteriorExitAdminTransform("room-exit", {}), {
  position: [-4, 0, 3],
  rotationY: 0,
  scaleMultiplier: 1,
});
assert.deepEqual(roomExitPosition, [-4, 0, 3], "the room door cue shares the approved exit position");
