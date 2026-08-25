import assert from "node:assert/strict";
import { DEFAULT_BUILD_OBJECTS, cloneDefaultBuildObjects, getDefaultBuildObject, isDefaultBuildObjectId } from "./defaultBuildLayout.ts";

assert.equal(DEFAULT_BUILD_OBJECTS.length, 131, "Reset Entire Town Layout restores every exported object");
assert.equal(new Set(DEFAULT_BUILD_OBJECTS.map((object) => object.id)).size, 131, "every baked object keeps a stable unique ID");
assert.deepEqual(
  Object.fromEntries(
    ["wooden-deer", "road", "path-stone", "floor-stone"].map((assetId) => [
      assetId,
      DEFAULT_BUILD_OBJECTS.filter((object) => object.assetId === assetId).length,
    ])
  ),
  { "wooden-deer": 1, road: 7, "path-stone": 15, "floor-stone": 11 }
);
assert.deepEqual(DEFAULT_BUILD_OBJECTS.filter((object) => object.assetId === "road").map((object) => object.label), [
  "Grey Road Tile", "Grey Road Tile 1", "Grey Road Tile 2", "Grey Road Tile 3", "Grey Road Tile 4", "Grey Road Tile 5", "Grey Road Tile 6",
]);
assert.equal(DEFAULT_BUILD_OBJECTS.some((object) => / Copy(?: Copy)*$/.test(object.label)), false, "default town labels do not contain legacy Copy chains");
assert.deepEqual(
  DEFAULT_BUILD_OBJECTS.find((object) => object.id === "14bad554-8765-449c-9d63-e748941b0040")?.position,
  [-1.549, 0, 6.51]
);
assert.deepEqual(
  DEFAULT_BUILD_OBJECTS.find((object) => object.id === "3c2f6009-d44c-4f85-a528-e7b768dd7915")?.position,
  [25.143, -2, 45.141],
  "an adjusted existing path uses the exported default position",
);
assert.deepEqual(
  DEFAULT_BUILD_OBJECTS.find((object) => object.id === "e56936b4-b514-460f-b708-91c6f42a116a")?.metadata.gameplayCollider,
  { mode: "block", width: 1, depth: 1, height: 2, offset: [0, 0, 0], rampDirection: -1 },
  "an adjusted existing collision is baked into reset defaults",
);
const defaultBlueHouse = DEFAULT_BUILD_OBJECTS.find((object) => object.id === "c635fd5b-3474-44ac-a681-128f954a9b12");
assert.equal(defaultBlueHouse?.metadata.modelUrl, "/models/custom/new/House_1Room_Blue.glb", "exported custom models become protected defaults");
assert.deepEqual(defaultBlueHouse?.position, [19.991, 0, 29.45]);
assert.equal(isDefaultBuildObjectId(defaultBlueHouse?.id ?? ""), true, "a baked custom model is excluded from User-placed assets");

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
