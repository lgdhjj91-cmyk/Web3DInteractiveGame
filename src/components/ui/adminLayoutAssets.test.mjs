import assert from "node:assert/strict";
import { getAdminAssetPickerLabel, getAdminAssetsForScene } from "./adminLayoutAssets.ts";
import { readFileSync } from "node:fs";

const townAssets = getAdminAssetsForScene("town");
const roomAssets = getAdminAssetsForScene("room");

assert.equal(townAssets.some((asset) => asset.id.startsWith("room-")), false, "town picker excludes room assets");
assert.deepEqual(
  roomAssets.map((asset) => asset.id),
  ["room-whiteboard", "room-wall-frame-left", "room-wall-frame-right", "room-photo-frame"],
  "room picker exposes exactly the requested decorations"
);
assert.equal(getAdminAssetPickerLabel("town"), "Town asset");
assert.equal(townAssets.find((asset) => asset.id === "street-coffee-shop")?.label, "Coffee Shop", "expansion assets use clean Admin labels without technical zone prefixes");
const panelSource = readFileSync(new URL("./AdminLayoutPanel.tsx", import.meta.url), "utf8");
assert.match(panelSource, /User-placed asset/);
assert.match(panelSource, /Add asset for free/);
assert.match(panelSource, /addAdminCustomObject/);
assert.match(panelSource, /Custom folder model/);
assert.match(panelSource, /Opacity/);
assert.equal(getAdminAssetPickerLabel("room"), "Room asset");
