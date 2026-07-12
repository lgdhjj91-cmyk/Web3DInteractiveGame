import assert from "node:assert/strict";
import {
  adjustHeight,
  adjustScale,
  getAssetTransformLimits,
  normalizeStoredItemCounts,
  storeSceneObject,
  takeStoredItem,
  removeRetiredBaseObjects,
} from "./editorOperations.ts";

assert.deepEqual(adjustHeight([2, 0.25, 4], 1), [2, 0.5, 4]);
assert.deepEqual(adjustHeight([2, 5, 4], 1), [2, 5, 4]);
assert.deepEqual(adjustHeight([2, -1, 4], -1), [2, -1, 4]);

const pondLimits = getAssetTransformLimits("pond");
assert.equal(pondLimits.minScale, 0.02);
assert.ok(pondLimits.minHeight < -1);
assert.deepEqual(adjustScale([0.021, 0.021, 0.021], -1, pondLimits.minScale), [0.02, 0.02, 0.02]);
assert.deepEqual(adjustHeight([2, -4.9, 4], -1, pondLimits), [2, -5, 4]);
assert.equal(getAssetTransformLimits("tree").minScale, 0.18);

const object = {
  id: "one",
  assetId: "tree",
  position: [0, 0, 0],
  rotation: [0, 0, 0],
  scale: [1, 1, 1],
  label: "Bench",
  metadata: {},
};
const stored = storeSceneObject([object], {}, "one");
assert.deepEqual(stored.objects, []);
assert.equal(stored.storedItems.tree, 1);
assert.equal(stored.storedObject?.id, "one");

const taken = takeStoredItem({ tree: 2 }, "tree");
assert.equal(taken.taken, true);
assert.equal(taken.storedItems.tree, 1);
assert.deepEqual(takeStoredItem({}, "tree"), { taken: false, storedItems: {} });
assert.deepEqual(normalizeStoredItemCounts({ tree: 2.8, campfire: -4, bad: 9 }), { tree: 2 });
assert.deepEqual(removeRetiredBaseObjects([
  { ...object, id: "95990ba0-964e-47c5-86da-5271acfadcec", assetId: "canal" },
  { ...object, id: "old-bulb", assetId: "lightbulb" },
  object,
]).map((item) => item.id), ["one"]);
