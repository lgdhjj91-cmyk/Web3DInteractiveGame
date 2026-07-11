import assert from "node:assert/strict";
import { DEFAULT_BUILD_OBJECTS, cloneDefaultBuildObjects } from "./defaultBuildLayout.ts";

assert.equal(DEFAULT_BUILD_OBJECTS.length, 23);
assert.equal(new Set(DEFAULT_BUILD_OBJECTS.map((object) => object.id)).size, 23);
assert.deepEqual(
  Object.fromEntries(
    ["wooden-deer", "road", "path-stone", "floor-stone"].map((assetId) => [
      assetId,
      DEFAULT_BUILD_OBJECTS.filter((object) => object.assetId === assetId).length,
    ])
  ),
  { "wooden-deer": 1, road: 7, "path-stone": 9, "floor-stone": 6 }
);
assert.equal(DEFAULT_BUILD_OBJECTS.filter((object) => object.label === "Cream Path Tile Copy").length, 2);
assert.equal(DEFAULT_BUILD_OBJECTS.filter((object) => object.label === "Cream Path Tile Copy Copy").length, 2);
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
