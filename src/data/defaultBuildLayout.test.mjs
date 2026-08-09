import assert from "node:assert/strict";
import { DEFAULT_BUILD_OBJECTS, cloneDefaultBuildObjects, getDefaultBuildObject, isDefaultBuildObjectId } from "./defaultBuildLayout.ts";

assert.equal(DEFAULT_BUILD_OBJECTS.length, 59);
assert.equal(new Set(DEFAULT_BUILD_OBJECTS.map((object) => object.id)).size, 59);
assert.deepEqual(
  Object.fromEntries(
    ["wooden-deer", "road", "path-stone", "floor-stone"].map((assetId) => [
      assetId,
      DEFAULT_BUILD_OBJECTS.filter((object) => object.assetId === assetId).length,
    ])
  ),
  { "wooden-deer": 1, road: 7, "path-stone": 9, "floor-stone": 6 }
);
assert.deepEqual(DEFAULT_BUILD_OBJECTS.filter((object) => object.assetId === "road").map((object) => object.label), [
  "Grey Road Tile", "Grey Road Tile 1", "Grey Road Tile 2", "Grey Road Tile 3", "Grey Road Tile 4", "Grey Road Tile 5", "Grey Road Tile 6",
]);
assert.equal(DEFAULT_BUILD_OBJECTS.some((object) => / Copy(?: Copy)*$/.test(object.label)), false, "default town labels do not contain legacy Copy chains");
assert.deepEqual(
  DEFAULT_BUILD_OBJECTS.find((object) => object.id === "14bad554-8765-449c-9d63-e748941b0040")?.position,
  [-1.549, 0, 6.51]
);

const firstClone = cloneDefaultBuildObjects();
const secondClone = cloneDefaultBuildObjects();
firstClone[0].position[0] = 999;
firstClone[0].metadata.changed = true;
assert.notEqual(secondClone[0].position[0], 999, "position arrays are cloned");
assert.equal(secondClone[0].metadata.changed, undefined, "metadata is cloned");
assert.equal(isDefaultBuildObjectId(DEFAULT_BUILD_OBJECTS[0].id), true, "stable baked IDs identify default town objects");
assert.equal(isDefaultBuildObjectId("new-user-object"), false, "newly placed objects are not default town objects");
const baked = getDefaultBuildObject(DEFAULT_BUILD_OBJECTS[0].id);
assert.deepEqual(baked, DEFAULT_BUILD_OBJECTS[0], "a default town object can be restored from its baked transform");
baked.position[0] = 999;
assert.notEqual(getDefaultBuildObject(DEFAULT_BUILD_OBJECTS[0].id)?.position[0], 999, "default reset lookups return fresh clones");
