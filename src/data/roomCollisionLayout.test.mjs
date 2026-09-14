import assert from "node:assert/strict";
import { resolveRoomCollisionSurfaces, ROOM_COLLISION_IDS } from "./roomCollisionLayout.ts";
import { createDefaultAdminLayoutContent, getAdminLayoutTransform, saveAdminLayoutTransform, saveAdminLayoutContent, loadAdminLayoutContent, resetAdminLayoutTransform } from "../store/adminLayoutStore.ts";
import { createLayoutExportJson } from "../components/ui/layoutExport.ts";
import { resolveHorizontalGameplayMovement } from "../game/gameplaySurfaces.ts";

const expected = [
  ["room-collision-bedside", [-0.9,0,-1.9], 0.6,0.5,0.7],
  ["room-collision-bed", [-2.3,-0.8,-2], 2,7.7,1.5],
  ["room-collision-desk", [1.8,0,-1.5], 2.8,1.5,2],
];
for (const [id, position, width, depth, height] of expected) {
 assert.deepEqual(getAdminLayoutTransform(id, {}), {position, rotationY:0, scaleMultiplier:1, gameplayCollider:{mode:"block",width,depth,height,offset:[0,0,0],rampDirection:-1}});
}
assert.equal(resolveRoomCollisionSurfaces({}).length, 3);
const disabled = Object.fromEntries(ROOM_COLLISION_IDS.map(id => [id, {...getAdminLayoutTransform(id, {}), gameplayCollider:{mode:"none"}}]));
const id = "room-collision-bed";
const transform = {
  position: [2, 0, 3], rotationY: Math.PI / 2, scaleMultiplier: 1,
  gameplayCollider: { mode: "block", width: 4, depth: 2, height: 1, offset: [0, 0, 1], rampDirection: -1 },
};
const saved = saveAdminLayoutTransform(createDefaultAdminLayoutContent(), id, transform);
const values = new Map();
const storage = { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
saveAdminLayoutContent(storage, saved);
const loaded = loadAdminLayoutContent(storage);
assert.deepEqual(loaded, saved, "room collision survives browser storage");
const exported = JSON.parse(createLayoutExportJson([], loaded.overrides));
assert.deepEqual(exported.adminOverrides[id], transform, "JSON preserves every collision setting");
const surfaces = resolveRoomCollisionSurfaces(exported.adminOverrides);
assert.deepEqual(surfaces[0].center, [3, 0.5, 3], "local offset follows rotation");
assert.equal(surfaces[0].width, 4);
assert.equal(surfaces[0].depth, 2);
assert.deepEqual(resolveHorizontalGameplayMovement({ from: [1.5, 3], to: [1.9, 3], feetY: 0, radius: 0.3, surfaces }), [1.5, 3], "configured room furniture blocks walking");
const removed = saveAdminLayoutTransform(loaded, id, { ...transform, gameplayCollider: { mode: "none" } });
assert.deepEqual(resolveRoomCollisionSurfaces(removed.overrides).filter(surface=>surface.id===id), [], "Remove restores walking");
assert.deepEqual(getAdminLayoutTransform(id, resetAdminLayoutTransform(loaded, id).overrides), getAdminLayoutTransform(id, {}), "Reset restores the approved default");

const lowFurniture = resolveRoomCollisionSurfaces({ ...disabled, [id]: { ...transform, position: [0,0,0], rotationY: 0, gameplayCollider: { ...transform.gameplayCollider, width: 2, depth: 2, height: 0.8, offset: [0,0,0] } } });
const { createMovementState, updatePlayerMovement } = await import("../components/scene/playerMovement.ts");
let movement = { position: {x:-1.5,y:0,z:0}, rotationY:0, state:createMovementState() };
for (let frame=0; frame<100; frame++) {
 movement = updatePlayerMovement({ ...movement, delta:1/60, yaw:0, input:{x:movement.position.x < 0 ? 1:0,z:0,sprint:false,jump:frame===0}, surfaces:lowFurniture });
}
assert.ok(Math.abs(movement.position.y-0.8)<0.001 && movement.isGrounded, "jump lands on a low room Block box instead of falling through");
