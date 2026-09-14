import assert from "node:assert/strict";
import { getHotspotsForScene, hotspots, isPositionWithinHotspot } from "./hotspots.ts";
import { roomExitPosition } from "./roomLayout.ts";
import { townHotspotPositions, townPlayerSpawn } from "./townLayout.ts";

const animalHotspots = hotspots.filter((hotspot) => hotspot.modal.variant === "animal");
const galleryHotspot = hotspots.find((hotspot) => hotspot.id === "gallery");
const houseHotspot = hotspots.find((hotspot) => hotspot.id === "house");

assert.equal(animalHotspots.length, 5, "all five roaming animals have hotspots");
assert.deepEqual(
  animalHotspots.map((hotspot) => hotspot.id),
  ["animal-cow", "animal-sheep", "animal-pig", "animal-llama", "animal-chicken"],
  "animal hotspots keep stable ids for interaction"
);

for (const hotspot of animalHotspots) {
  assert.ok(hotspot.label.includes(":"), `${hotspot.id} has a speech bubble style label`);
  assert.ok(hotspot.radius >= 1.5, `${hotspot.id} has a usable interaction radius`);
  assert.equal(typeof hotspot.markerHeight, "number", `${hotspot.id} sets a bubble height above the model`);
  assert.deepEqual(hotspot.position, townHotspotPositions[hotspot.id], `${hotspot.id} follows the town layout data`);
  assert.ok(hotspot.position[0] <= -22, `${hotspot.id} starts in the distant left-side nature habitat`);
  assert.ok(hotspot.position[2] >= 11, `${hotspot.id} starts near the barn and nature backdrop`);
}

assert.deepEqual(townPlayerSpawn, [0, 0, 3.6], "town spawn keeps the original working player start");
assert.deepEqual(hotspots.find((hotspot) => hotspot.id === "circus")?.position, townHotspotPositions.circus);
assert.deepEqual(hotspots.find((hotspot) => hotspot.id === "fountain")?.position, townHotspotPositions.fountain);
assert.deepEqual(hotspots.find((hotspot) => hotspot.id === "shop")?.position, townHotspotPositions.shop);
assert.deepEqual(hotspots.find((hotspot) => hotspot.id === "gallery")?.position, townHotspotPositions.gallery);
assert.deepEqual(hotspots.find((hotspot) => hotspot.id === "house")?.position, townHotspotPositions.house);
assert.equal(galleryHotspot?.modal.variant, "gallery", "gallery hotspot opens the persisted gallery modal");
assert.ok(houseHotspot, "house hotspot is registered");
assert.ok((houseHotspot?.radius ?? 0) >= 4, "larger house has a larger interaction radius");
assert.ok((houseHotspot?.markerHeight ?? 0) >= 5, "larger house marker sits above the taller model");

const mainTownNpcHotspots = getHotspotsForScene("tentRoom").filter((hotspot) => hotspot.serviceId);
assert.deepEqual(
  mainTownNpcHotspots.map((hotspot) => [hotspot.id, hotspot.serviceId]),
  [["main-town-police", "town-safety"], ["main-town-business-man", "business-advice"]],
  "both Main Town NPCs open their own related quests",
);

const roomObjectHotspots = hotspots.filter((hotspot) =>
  ["room-photo-frame", "room-wall-frame-left", "room-wall-frame-right", "room-computer", "room-whiteboard", "room-bed"].includes(hotspot.id)
);

assert.equal(roomObjectHotspots.length, 6, "six room object hotspots are registered");
assert.deepEqual(
  roomObjectHotspots.map((hotspot) => [hotspot.id, hotspot.modal.variant]),
  [
    ["room-photo-frame", "photoFrame"],
    ["room-wall-frame-left", "wallFrame"],
    ["room-wall-frame-right", "wallFrame"],
    ["room-computer", "computerBookmarks"],
    ["room-whiteboard", "whiteboardMemo"],
    ["room-bed", "bedSleep"],
  ],
  "room object hotspots keep stable ids and modal variants"
);

for (const hotspot of roomObjectHotspots) {
  assert.equal(hotspot.scene, "room", `${hotspot.id} belongs to the room scene`);
  assert.ok(hotspot.radius >= 0.85, `${hotspot.id} has a usable interaction radius`);
  assert.equal(typeof hotspot.markerHeight, "number", `${hotspot.id} sets a marker height above the object`);
}

const movedShopPosition = [18.5, 0.2, -3.75];
assert.deepEqual(
  getHotspotsForScene("town", { "market-collab-shop": { position: movedShopPosition } }).find((hotspot) => hotspot.id === "shop")?.position,
  movedShopPosition,
  "moving an interactive town asset keeps its hotspot aligned"
);

const resolvedTownHallPassport = getHotspotsForScene("town").find((hotspot) => hotspot.id === "circus");
const tentEntrance = getHotspotsForScene("town").find((hotspot) => hotspot.id === "tent-entrance");
assert.deepEqual(
  resolvedTownHallPassport?.position,
  [townHotspotPositions.circus[0] + 3.5, townHotspotPositions.circus[1], townHotspotPositions.circus[2] + 3.9],
  "the Town Hall passport desk sits at its reachable front-right entrance instead of inside the building",
);
assert.ok(
  Math.hypot(
    (resolvedTownHallPassport?.position[0] ?? 0) - (tentEntrance?.position[0] ?? 0),
    (resolvedTownHallPassport?.position[2] ?? 0) - (tentEntrance?.position[2] ?? 0),
  ) > (tentEntrance?.radius ?? 0) + 1.5,
  "the passport desk does not compete with the craft-tent entrance prompt",
);

const movedWhiteboard = getHotspotsForScene("room", {
  "room-whiteboard": {
    position: [-2.45, 1.95, -2.28],
    rotationY: 0.2,
    scaleMultiplier: 1.25,
  },
}).find((hotspot) => hotspot.id === "room-whiteboard");

assert.deepEqual(movedWhiteboard?.position, [-2.45, 0, -2.28], "the whiteboard hotspot follows the edited X/Z position");
assert.equal(movedWhiteboard?.markerHeight, 3.3735, "the whiteboard marker follows edited height and baked size");
assert.equal(movedWhiteboard?.radius, 2.4375, "the whiteboard interaction radius follows edited and baked size");
assert.deepEqual(hotspots.find((hotspot) => hotspot.id === "room-exit")?.position, roomExitPosition, "the exit hotspot uses the shared door position");

const movedBalloonObject = {
  id: "test-balloon",
  assetId: "hot-air-balloon-blue",
  position: [12, 2.5, -9],
  rotation: [0, 0, 0],
  scale: [0.9, 0.9, 0.9],
  label: "Blue Hot Air Balloon",
  metadata: {},
};
const balloonHotspot = getHotspotsForScene("town", {}, [movedBalloonObject]).find((hotspot) => hotspot.id === "balloon-flight");
assert.deepEqual(balloonHotspot?.position, [12, 3.9, -7.7], "balloon game hotspot follows the editable balloon basket");
assert.equal(isPositionWithinHotspot(balloonHotspot, [12, 3.8, -7.7]), true, "raised player can enter the balloon game");
assert.equal(isPositionWithinHotspot(balloonHotspot, [12, 0, -7.7]), false, "player on the ground cannot enter through the platform");
