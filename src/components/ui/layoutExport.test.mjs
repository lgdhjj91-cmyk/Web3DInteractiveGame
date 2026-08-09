import assert from "node:assert/strict";
import { createLayoutExportJson } from "./layoutExport.ts";
const parsed = JSON.parse(createLayoutExportJson([{ id: "a" }], { "market-cart": { position: [1,2,3], rotationY: 0, scaleMultiplier: 1 } }));
assert.equal(parsed.userObjects[0].id, "a");
assert.deepEqual(parsed.adminOverrides["market-cart"].position, [1,2,3]);
