import assert from "node:assert/strict";
import { CHARACTER_IDS, getNextCharacterId } from "./characterSelection.ts";
import { SHINCHAN_MODEL_SCALE } from "./characterVisuals.ts";

assert.deepEqual(CHARACTER_IDS, ["cubone", "cat", "shinchan"], "available characters are ordered for cycling");
assert.equal(getNextCharacterId("cubone"), "cat", "cubone cycles to cat");
assert.equal(getNextCharacterId("cat"), "shinchan", "cat cycles to shinchan");
assert.equal(getNextCharacterId("shinchan"), "cubone", "shinchan cycles back to cubone");
assert.equal(SHINCHAN_MODEL_SCALE, 0.98, "Shinchan uses a slightly smaller visual scale than before");
