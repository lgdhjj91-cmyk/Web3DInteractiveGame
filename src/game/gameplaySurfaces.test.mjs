import assert from "node:assert/strict";
import {
  getGameplaySupportHeight,
  getSuggestedGameplayCollider,
  resolveGameplaySurfaces,
  resolveHorizontalGameplayMovement,
  worldToGameplayLocal,
} from "./gameplaySurfaces.ts";

const EPSILON = 0.0001;
const close = (actual, expected, message) =>
  assert.ok(Math.abs(actual - expected) < EPSILON, `${message}: expected ${expected}, got ${actual}`);

const block = {
  id: "house",
  mode: "block",
  center: [0, 1.5, 0],
  rotationY: 0,
  width: 4,
  depth: 4,
  height: 3,
  rampDirection: -1,
};

assert.deepEqual(worldToGameplayLocal([2, 0], [0, 0], Math.PI / 2).map((value) => Math.round(value)), [0, 2], "world points rotate into collider-local space");

const blocked = resolveHorizontalGameplayMovement({
  from: [-3, 0],
  to: [-1.8, 0],
  feetY: 0,
  radius: 0.3,
  surfaces: [block],
});
close(blocked[0], -3, "a house blocks entry");

const sliding = resolveHorizontalGameplayMovement({
  from: [-2.4, 0],
  to: [-1.8, 0.8],
  feetY: 0,
  radius: 0.3,
  surfaces: [block],
});
close(sliding[0], -2.4, "a blocked axis stays outside");
close(sliding[1], 0.8, "the free axis slides along the wall");

const platform = { ...block, id: "rock", mode: "platform", center: [0, 0.5, 0], width: 2, depth: 2, height: 1 };
close(getGameplaySupportHeight([platform], 0, 0, 2), 1, "platform exposes a landable top");
assert.equal(getGameplaySupportHeight([platform], 1.2, 0, 2), 0, "outside a platform falls back to ground");

const ramp = { ...block, id: "stairs", mode: "ramp", center: [0, 1, 0], width: 4, depth: 6, height: 2, rampDirection: -1 };
close(getGameplaySupportHeight([ramp], 0, 3, 0.2), 0, "ramp is low at positive local Z");
close(getGameplaySupportHeight([ramp], 0, 0, 1.2), 1, "ramp interpolates through the middle");
close(getGameplaySupportHeight([ramp], 0, -3, 2.2), 2, "ramp is high at negative local Z");

const sceneObjects = [
  { id: "stairs", assetId: "stone-path-stairs", position: [10, 2, -5], rotation: [0, Math.PI / 2, 0], scale: [1, 1, 1], metadata: {} },
  { id: "disabled-rock", assetId: "rock-small", position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1], metadata: { gameplayCollider: { mode: "none" } } },
];
const resolved = resolveGameplaySurfaces(sceneObjects);
assert.equal(resolved.length, 1, "explicit none disables a suggested collider");
assert.equal(resolved[0].id, "stairs");
assert.deepEqual(resolved[0].center, [10, 4.1, -5], "suggested collider follows object position and offset");
assert.equal(resolved[0].rotationY, Math.PI / 2, "collider follows object turn");

assert.equal(getSuggestedGameplayCollider("house")?.mode, "block", "houses get a solid suggested preset");
assert.equal(getSuggestedGameplayCollider("rock-wide")?.mode, "platform", "rocks get a standable suggested preset");
assert.equal(getSuggestedGameplayCollider("stone-path-stairs")?.mode, "ramp", "stairs get a walkable suggested preset");
assert.equal(getSuggestedGameplayCollider("tree-pine"), null, "decorations stay collision-free by default");
