import assert from "node:assert/strict";
import { CHARACTER_IDS } from "./characterSelection.ts";
import { CHARACTER_VISUALS } from "./characterVisuals.ts";

assert.deepEqual(CHARACTER_IDS, ["cubone", "cat", "shinchan"], "test covers all character visuals");
assert.equal(CHARACTER_VISUALS.cubone.forwardRotationY, Math.PI, "cubone source faces -Z");
assert.equal(CHARACTER_VISUALS.cat.forwardRotationY, 0, "cat source is opposite cubone and needs no wrapper flip");
assert.equal(CHARACTER_VISUALS.shinchan.forwardRotationY, -Math.PI / 2, "shinchan source needs opposite quarter-turn correction");
