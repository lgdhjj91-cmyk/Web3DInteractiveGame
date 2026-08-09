import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const adminSource = readFileSync(new URL("../components/ui/AdminLayoutPanel.tsx", import.meta.url), "utf8");
const sceneItemSource = readFileSync(new URL("../world/SceneItem.tsx", import.meta.url), "utf8");
const playerSource = readFileSync(new URL("../components/scene/Player.tsx", import.meta.url), "utf8");

assert.match(adminSource, /Walk collision/, "admin exposes collision controls for the selected model");
assert.match(adminSource, /Use suggested/, "admin can apply a lightweight preset");
assert.match(adminSource, /Standable/, "admin explains the jump-on platform mode");
assert.match(adminSource, /Ramp/, "admin exposes walkable ramps for stairs");
assert.match(sceneItemSource, /GameplayColliderPreview/, "selected objects render an invisible-volume preview");
assert.match(playerSource, /resolveGameplaySurfaces/, "runtime player movement consumes editor-authored gameplay surfaces");
assert.match(playerSource, /surfaces: gameplaySurfaces/, "resolved surfaces feed the pure movement loop");
