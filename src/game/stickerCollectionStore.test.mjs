import assert from "node:assert/strict";
import { stickerDefinitions, stickerSets } from "../data/stickerDefinitions.ts";
import * as stickerCollectionStore from "./stickerCollectionStore.ts";
import {
  STICKER_STORAGE_KEY,
  collectStickerForState,
  createDefaultStickerCollectionState,
  getStickerSetProgress,
  loadStickerCollectionState,
  saveStickerCollectionState,
} from "./stickerCollectionStore.ts";

class MemoryStorage {
  values = new Map();
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, value); }
}

assert.deepEqual(stickerSets.map((set) => set.size), [6, 6, 7, 3, 4]);
assert.equal(stickerDefinitions.length, 26);
assert.equal(typeof stickerCollectionStore.collectStickersForEvent, "function", "world events can resolve sticker unlocks");

const campResult = stickerCollectionStore.collectStickersForEvent(
  createDefaultStickerCollectionState(),
  { type: "VISIT_SCENE", id: "campArea" }
);
assert.ok(campResult.state.collectedStickerIds.includes("sticker-nature-cloud"), "entering Cozy Camp unlocks Sleepy Cloud");

let state = createDefaultStickerCollectionState();
const natureIds = stickerDefinitions.filter((sticker) => sticker.setId === "nature").map((sticker) => sticker.id);
for (const id of natureIds) state = collectStickerForState(state, id).state;

assert.deepEqual(getStickerSetProgress(state, "nature"), { collected: 6, total: 6 });
assert.deepEqual(state.completedSetIds, ["nature"], "a completed set is rewarded once");
assert.ok(state.collectedStickerIds.includes("sticker-rare-comet"), "completing Nature unlocks Pastel Comet");
assert.ok(state.collectedStickerIds.includes("sticker-special-leaf-crown"), "completing Nature also unlocks its Barnyard Magic sticker");
assert.equal(collectStickerForState(state, natureIds[0]).newlyCollected, false);
assert.deepEqual(collectStickerForState(state, natureIds[0]).state, state);

const storage = new MemoryStorage();
saveStickerCollectionState(storage, state);
assert.deepEqual(loadStickerCollectionState(storage), state);
assert.ok(storage.values.has(STICKER_STORAGE_KEY));

let completionState = createDefaultStickerCollectionState();
for (const sticker of stickerDefinitions.filter((item) => item.setId !== "special")) {
  completionState = collectStickerForState(completionState, sticker.id).state;
}
assert.ok(completionState.completedSetIds.includes("special"), "all four existing sets can unlock and complete Barnyard Magic");
assert.equal(getStickerSetProgress(completionState, "special").collected, 4);
