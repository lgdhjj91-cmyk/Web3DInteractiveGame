import assert from "node:assert/strict";
import { shouldShowWorldLabel } from "./worldLabelVisibility.ts";

assert.equal(shouldShowWorldLabel(3, 4), true);
assert.equal(shouldShowWorldLabel(4, 4), true);
assert.equal(shouldShowWorldLabel(4.01, 4), false);
assert.equal(shouldShowWorldLabel(Number.NaN, 4), false);
