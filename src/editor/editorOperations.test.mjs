import assert from "node:assert/strict";
import {
  adjustHeight,
  adjustScale,
  getAssetTransformLimits,
  getNextDuplicateLabel,
  normalizeLegacyDuplicateLabels,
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

const roadObjects = [
  { ...object, id: "road-0", assetId: "road", label: "Grey Road Tile" },
  { ...object, id: "road-1", assetId: "road", label: "Grey Road Tile Copy" },
  { ...object, id: "road-2", assetId: "road", label: "Grey Road Tile Copy Copy" },
];
const normalizedRoads = normalizeLegacyDuplicateLabels(roadObjects);
assert.deepEqual(normalizedRoads.map((item) => item.label), ["Grey Road Tile", "Grey Road Tile 1", "Grey Road Tile 2"]);
assert.equal(getNextDuplicateLabel(normalizedRoads[1], normalizedRoads), "Grey Road Tile 3", "copying a numbered copy uses the next family number");
const numberedCustomModel = { ...object, id: "custom-2024", assetId: "custom-model", label: "Robot 2024", metadata: { customAssetName: "Robot 2024" } };
assert.equal(getNextDuplicateLabel(numberedCustomModel, [numberedCustomModel]), "Robot 2024 1", "natural numbers in custom model names remain part of the base label");
