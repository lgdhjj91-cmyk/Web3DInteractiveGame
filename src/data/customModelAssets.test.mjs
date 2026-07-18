import assert from "node:assert/strict";
import { createCustomModelMetadata, humanizeCustomModelName, normalizeCustomModelManifest } from "./customModelAssets.ts";

assert.equal(humanizeCustomModelName("/models/custom/my_new-shop.glb"), "My New Shop");
assert.deepEqual(
  normalizeCustomModelManifest({
    assets: [
      { name: "Robot Friend", url: "/models/custom/Robot Friend.glb" },
      { name: "", url: "/models/custom/park_tree.glb" },
      { name: "Wrong type", url: "/models/custom/readme.txt" },
      { name: "Unsafe", url: "https://example.com/model.glb" },
      { name: "Duplicate", url: "/models/custom/park_tree.glb" },
    ],
  }),
  [
    { name: "Robot Friend", url: "/models/custom/Robot Friend.glb" },
    { name: "Park Tree", url: "/models/custom/park_tree.glb" },
  ],
  "custom manifest accepts local GLBs, humanizes blank names, and removes invalid duplicates"
);

assert.deepEqual(createCustomModelMetadata({ name: "Robot Friend", url: "/models/custom/Robot Friend.glb" }), {
  buildCost: 0,
  customAssetName: "Robot Friend",
  modelUrl: "/models/custom/Robot Friend.glb",
});
