import assert from "node:assert/strict";
import { getAdminNudge, nudgePosition } from "./adminPositionNudge.ts";

assert.deepEqual(getAdminNudge({ code: "KeyA" }), [-0.1, 0, 0]);
assert.deepEqual(getAdminNudge({ code: "ArrowRight" }), [0.1, 0, 0]);
assert.deepEqual(getAdminNudge({ code: "KeyW" }), [0, 0, -0.1]);
assert.deepEqual(getAdminNudge({ code: "ArrowDown" }), [0, 0, 0.1]);
assert.deepEqual(getAdminNudge({ code: "KeyQ" }), [0, -0.1, 0]);
assert.deepEqual(getAdminNudge({ code: "PageUp" }), [0, 0.1, 0]);
assert.deepEqual(getAdminNudge({ code: "KeyD", shiftKey: true }), [1, 0, 0]);
assert.deepEqual(getAdminNudge({ code: "KeyE", altKey: true }), [0, 0.01, 0]);
assert.equal(getAdminNudge({ code: "Space" }), null);
assert.deepEqual(nudgePosition([1.234, -0.19, 4], [0.01, 0, -0.1]), [1.244, -0.19, 3.9]);
