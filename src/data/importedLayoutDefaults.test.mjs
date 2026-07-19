import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { DEFAULT_BUILD_OBJECTS } from "./defaultBuildLayout.ts";
import { AUTHORED_ADMIN_TRANSFORMS } from "./authoredAdminTransforms.ts";
import { ADMIN_LAYOUT_STORAGE_KEY } from "../store/adminLayoutStore.ts";

const hashJson = (value) => createHash("sha256").update(JSON.stringify(value)).digest("hex");

assert.equal(DEFAULT_BUILD_OBJECTS.length, 59, "the approved export supplies every default placed object");
assert.equal(Object.keys(AUTHORED_ADMIN_TRANSFORMS).length, 106, "the approved export supplies every authored Admin transform");
assert.equal(ADMIN_LAYOUT_STORAGE_KEY, "pastel-plaza-admin-layout:v2", "old Admin overrides cannot mask the new baked layout");
assert.equal(
  hashJson(DEFAULT_BUILD_OBJECTS),
  "881978b2dde3228d24858a817623e2cb3ffd3c660cc7cdda5762b8987a6070ce",
  "default placed objects exactly match the approved layout export"
);
assert.equal(
  hashJson(AUTHORED_ADMIN_TRANSFORMS),
  "f4692b9028b55a776ae214a988d95663aa1c39bc79679738bc57c0533e651d33",
  "authored Admin transforms preserve the approved export and every inherited baked size"
);
assert.equal(AUTHORED_ADMIN_TRANSFORMS["plaza-fountain"].scaleMultiplier, 2, "the central fountain keeps its previous baked size");
assert.equal(AUTHORED_ADMIN_TRANSFORMS["plaza-lantern-west"].scaleMultiplier, 3, "central lanterns keep their previous baked size");
assert.equal(AUTHORED_ADMIN_TRANSFORMS["market-stalls-large"].scaleMultiplier, 1.3, "market stalls keep their previous baked size");
assert.equal(AUTHORED_ADMIN_TRANSFORMS["village-hedge"].scaleMultiplier, 3, "village grass and hedges keep their previous baked size");
assert.equal(AUTHORED_ADMIN_TRANSFORMS["town-tree-11"].scaleMultiplier, 3, "town trees keep their previous baked size");
assert.equal(AUTHORED_ADMIN_TRANSFORMS["room-whiteboard"].scaleMultiplier, 1.2, "room props keep their previous baked size");
assert.equal(AUTHORED_ADMIN_TRANSFORMS["market-cart"].scaleMultiplier, 2, "the exported shop-area size edit remains untouched");
