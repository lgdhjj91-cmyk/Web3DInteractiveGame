import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { DEFAULT_BUILD_OBJECTS } from "./defaultBuildLayout.ts";
import { AUTHORED_ADMIN_TRANSFORMS } from "./authoredAdminTransforms.ts";
import { ADMIN_LAYOUT_STORAGE_KEY } from "../store/adminLayoutStore.ts";

const hashJson = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex");

assert.equal(DEFAULT_BUILD_OBJECTS.length, 131, "the approved export supplies every default placed object");
assert.equal(Object.keys(AUTHORED_ADMIN_TRANSFORMS).length, 108, "the approved export plus Music Shop decorations supplies every authored Admin transform");
assert.equal(ADMIN_LAYOUT_STORAGE_KEY, "pastel-plaza-admin-layout:v3", "old Admin overrides cannot mask the new baked layout");
assert.equal(
  hashJson(DEFAULT_BUILD_OBJECTS),
  "a5926e8101b5e91714c21bc8830e4587c52e80a8b6edcf9e6c0e1a7e67304aa4",
  "default placed objects exactly match the approved layout export"
);
assert.equal(
  hashJson(AUTHORED_ADMIN_TRANSFORMS),
  "319a666eaaa36c2aaad6b2307d925aec8b719442bbf0908d196ca309a54d4fbd",
  "authored Admin transforms preserve the approved export and every inherited baked size"
);
assert.equal(AUTHORED_ADMIN_TRANSFORMS["plaza-fountain"].scaleMultiplier, 2, "the central fountain keeps its previous baked size");
assert.equal(AUTHORED_ADMIN_TRANSFORMS["plaza-lantern-west"].scaleMultiplier, 3, "central lanterns keep their previous baked size");
assert.equal(AUTHORED_ADMIN_TRANSFORMS["market-stalls-large"].scaleMultiplier, 1.3, "market stalls keep their previous baked size");
assert.equal(AUTHORED_ADMIN_TRANSFORMS["village-hedge"].scaleMultiplier, 3, "village grass and hedges keep their previous baked size");
assert.equal(AUTHORED_ADMIN_TRANSFORMS["town-tree-11"].scaleMultiplier, 3, "town trees keep their previous baked size");
assert.equal(AUTHORED_ADMIN_TRANSFORMS["room-whiteboard"].scaleMultiplier, 1.56, "whiteboard bakes the approved 1.3 editor size into its previous 1.2 base size");
assert.equal(AUTHORED_ADMIN_TRANSFORMS["market-cart"].scaleMultiplier, 2, "the exported shop-area size edit remains untouched");
