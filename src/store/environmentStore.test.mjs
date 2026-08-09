import assert from "node:assert/strict";
import { ENVIRONMENT_PALETTES, bulbIntensityForMode, normalizeEnvironmentMode } from "./environmentStore.ts";

assert.equal(normalizeEnvironmentMode("night"), "night");
assert.equal(normalizeEnvironmentMode("bad"), "day");
assert.equal(ENVIRONMENT_PALETTES.evening.background, "#e9a77d");
assert.deepEqual(["day", "evening", "night"].map(bulbIntensityForMode), [0, 2.2, 2.8]);
