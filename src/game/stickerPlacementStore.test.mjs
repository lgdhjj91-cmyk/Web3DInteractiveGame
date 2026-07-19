import assert from "node:assert/strict";
import {
  STICKER_PLACEMENT_STORAGE_KEY,
  createDefaultStickerPlacementState,
  isStickerAvailableForPlacement,
  loadStickerPlacementState,
  placeStickerForState,
  removeStickerForState,
  saveStickerPlacementState,
  updateStickerPlacementForState,
} from "./stickerPlacementStore.ts";

class MemoryStorage {
  values = new Map();
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, value); }
}

const placementInput = {
  id: "placed-leaf",
  stickerId: "sticker-nature-leaf",
  sceneId: "town",
  position: [1, 0.02, 2],
  quaternion: [-0.7071068, 0, 0, 0.7071068],
  rotation: 0,
  scale: 1,
};

const defaults = createDefaultStickerPlacementState();
assert.equal(isStickerAvailableForPlacement(defaults, "sticker-nature-leaf", ["sticker-nature-leaf"]), true);

const first = placeStickerForState(defaults, placementInput);
assert.equal(first.placed, true, "a collected available sticker can be placed");
assert.equal(first.state.placements.length, 1);
assert.equal(isStickerAvailableForPlacement(first.state, "sticker-nature-leaf", ["sticker-nature-leaf"]), false, "a placed sticker leaves the bag");

const duplicate = placeStickerForState(first.state, { ...placementInput, id: "duplicate", position: [4, 0.02, 5] });
assert.equal(duplicate.placed, false, "the same owned sticker cannot be placed twice");
assert.deepEqual(duplicate.state, first.state);

const transformed = updateStickerPlacementForState(first.state, "placed-leaf", { rotation: 0.5, scale: 1.4 });
assert.equal(transformed.placements[0].rotation, 0.5);
assert.equal(transformed.placements[0].scale, 1.4);
assert.equal(transformed.placements.length, 1, "editing does not duplicate the sticker");

const peeled = removeStickerForState(transformed, "placed-leaf");
assert.equal(peeled.placements.length, 0);
assert.equal(isStickerAvailableForPlacement(peeled, "sticker-nature-leaf", ["sticker-nature-leaf"]), true, "peeling returns the sticker to the bag");

const storage = new MemoryStorage();
saveStickerPlacementState(storage, first.state);
assert.deepEqual(loadStickerPlacementState(storage), first.state, "valid placements persist");
assert.ok(storage.values.has(STICKER_PLACEMENT_STORAGE_KEY));

storage.setItem(STICKER_PLACEMENT_STORAGE_KEY, JSON.stringify({
  placements: [
    placementInput,
    { ...placementInput, id: "duplicate" },
    { ...placementInput, id: "unknown", stickerId: "sticker-nope" },
    { ...placementInput, id: "bad-scene", stickerId: "sticker-town-tent", sceneId: "space" },
    { ...placementInput, id: "bad-number", stickerId: "sticker-town-shop", position: [1, "oops", 3] },
  ],
}));
const normalized = loadStickerPlacementState(storage);
assert.deepEqual(normalized.placements.map((item) => item.id), ["placed-leaf"], "invalid and duplicate saved placements are discarded");
