import assert from "node:assert/strict";
import { getAdminAssetPickerLabel, getAdminAssetsForScene } from "./adminLayoutAssets.ts";
import { readFileSync } from "node:fs";

const townAssets = getAdminAssetsForScene("town");
const roomAssets = getAdminAssetsForScene("room");
const mainTownNpcs = getAdminAssetsForScene("tentRoom");
const coffeeNpcs = getAdminAssetsForScene("coffeeShop");
const flowerNpcs = getAdminAssetsForScene("flowerShop");
const musicNpcs = getAdminAssetsForScene("musicShop");

assert.equal(townAssets.some((asset) => asset.id.startsWith("room-")), false, "town picker excludes room assets");
assert.deepEqual(
  roomAssets.map((asset) => asset.id),
  ["room-whiteboard", "room-wall-frame-left", "room-wall-frame-right", "room-photo-frame", "room-collision-bed", "room-collision-desk", "room-collision-chair", "room-collision-bedside", "room-collision-wardrobe", "room-collision-suitcase", "room-collision-extra-1", "room-collision-extra-2", "room-exit"],
  "room picker exposes its decorations and exit"
);
assert.equal(getAdminAssetPickerLabel("town"), "Town asset");
assert.equal(townAssets.find((asset) => asset.id === "street-coffee-shop")?.label, "Coffee Shop", "expansion assets use clean Admin labels without technical zone prefixes");
const panelSource = readFileSync(new URL("./AdminLayoutPanel.tsx", import.meta.url), "utf8");
assert.match(panelSource, /User-placed asset/);
assert.match(panelSource, /Default town objects/);
assert.match(panelSource, /isDefaultBuildObjectId/);
assert.match(panelSource, /Add asset for free/);
assert.match(panelSource, /addAdminCustomObject/);
assert.match(panelSource, /Custom folder model/);
assert.match(panelSource, /Opacity/);
assert.match(panelSource, /resetObject/);
assert.match(panelSource, /duplicateSelectedObject\(\{ free: true \}\)/);
assert.match(panelSource, /Confirm delete/);
assert.match(panelSource, /deleteObject/);
assert.match(panelSource, /inputMode="decimal"/);
assert.match(panelSource, /onBlur=/);
assert.match(panelSource, /event\.key === "Enter"/);
assert.match(panelSource, /Unlock movement/);
assert.match(panelSource, /Lock movement/);
assert.match(panelSource, /getAdminNudge/);
assert.match(panelSource, /nudgePosition/);
assert.match(panelSource, /isEditableKeyboardTarget/);
assert.match(panelSource, /isMovementUnlocked/);
assert.doesNotMatch(panelSource, /setMovementUnlocked\(false\)/, "only the manual movement button changes the unlocked state");
assert.match(panelSource, /disabled=\{!isDragEnabled && !isMovementUnlocked\}/, "manual locking remains available after Drag mode is switched off");
assert.match(panelSource, /window\.addEventListener\("keydown"/);
assert.match(panelSource, /Position keys/);
assert.doesNotMatch(panelSource, /Set admin password|Create password|state\.setPassword/);
assert.equal(getAdminAssetPickerLabel("room"), "Room item");
assert.deepEqual(mainTownNpcs.map(({ id }) => id), ["main-town-police", "main-town-business-man", "tent-exit"], "Main Town Admin exposes both NPCs and the exit");
assert.deepEqual(coffeeNpcs.map(({ id }) => id), ["coffee-shop-chef", "coffee-shop-exit"], "Coffee Shop Admin exposes the Chef and exit");
assert.deepEqual(flowerNpcs.map(({ id }) => id), ["flower-shop-farmer", "flower-shop-exit"], "Flower Shop Admin exposes the Farmer and exit");
assert.deepEqual(musicNpcs.map(({ id }) => id), ["music-shop-streamer", "music-shop-exit"], "Music Shop Admin exposes the Streamer and exit");
assert.deepEqual(getAdminAssetsForScene("campArea").map(({ id }) => id), ["camp-exit"], "Camp Admin exposes its exit");
assert.equal(getAdminAssetPickerLabel("tentRoom"), "Room item");
assert.equal(getAdminAssetPickerLabel("musicShop"), "Room item");
