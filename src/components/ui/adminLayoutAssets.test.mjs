import assert from "node:assert/strict";
import { getAdminAssetPickerLabel, getAdminAssetsForScene } from "./adminLayoutAssets.ts";

const townAssets = getAdminAssetsForScene("town");
const roomAssets = getAdminAssetsForScene("room");

assert.equal(townAssets.some((asset) => asset.id.startsWith("room-")), false, "town picker excludes room assets");
assert.deepEqual(
  roomAssets.map((asset) => asset.id),
  ["room-whiteboard", "room-wall-frame-left", "room-wall-frame-right", "room-photo-frame"],
  "room picker exposes exactly the requested decorations"
);
assert.equal(getAdminAssetPickerLabel("town"), "Town asset");
assert.equal(getAdminAssetPickerLabel("room"), "Room asset");
