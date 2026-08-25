import assert from "node:assert/strict";
import { AUTHORED_ADMIN_TRANSFORMS } from "./authoredAdminTransforms.ts";

assert.equal(Object.keys(AUTHORED_ADMIN_TRANSFORMS).length, 108);
assert.equal(Object.keys(AUTHORED_ADMIN_TRANSFORMS).filter((id) => id.startsWith("room-")).length, 4);
assert.deepEqual(AUTHORED_ADMIN_TRANSFORMS["room-whiteboard"]?.position, [-3.42, 2.72, -0.14]);
assert.deepEqual(AUTHORED_ADMIN_TRANSFORMS["entrance-arch-left"]?.position, [-5.533, 0, 4.682]);
assert.equal(AUTHORED_ADMIN_TRANSFORMS["main-welcome-tent"]?.rotationY, 6.021385919380437);
assert.deepEqual(AUTHORED_ADMIN_TRANSFORMS["market-collab-shop"]?.position, [10.306, 0, -2.315], "adjusted authored positions are baked");
assert.equal(AUTHORED_ADMIN_TRANSFORMS["tent-banner-left"]?.scaleMultiplier, 3, "exported relative size preserves the existing authored scale");
assert.equal(AUTHORED_ADMIN_TRANSFORMS["town-tree-1"]?.scaleMultiplier, 1.5, "adjusted authored size becomes the new reset size");
