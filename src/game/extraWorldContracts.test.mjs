import assert from "node:assert/strict";
import { hiddenStarStickerMap } from "../data/stickerDefinitions.ts";
import { getHotspotsForScene, hotspots } from "../data/hotspots.ts";
import { WORLD_SCENE_IDS } from "./sceneIds.ts";

assert.deepEqual(WORLD_SCENE_IDS, { outside: "town", tentRoom: "tentRoom", campArea: "campArea" });
assert.deepEqual(Object.keys(hiddenStarStickerMap).sort(), ["camp-hidden-star-a", "camp-hidden-star-b", "camp-hidden-star-c"]);

const tentPortal = hotspots.find((hotspot) => hotspot.id === "tent-entrance");
const campPortal = hotspots.find((hotspot) => hotspot.id === "camp-entrance");
assert.equal(tentPortal?.action?.targetScene, "tentRoom");
assert.equal(campPortal?.action?.targetScene, "campArea");
assert.ok(getHotspotsForScene("tentRoom").some((hotspot) => hotspot.id === "tent-exit"));
assert.ok(getHotspotsForScene("tentRoom").some((hotspot) => hotspot.modal.variant === "stickerAlbum"));
assert.ok(getHotspotsForScene("campArea").some((hotspot) => hotspot.id === "camp-exit"));
assert.ok(getHotspotsForScene("campArea").some((hotspot) => hotspot.modal.variant === "campfire"));
