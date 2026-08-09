import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const sceneItemSource = readFileSync(new URL("../world/SceneItem.tsx", import.meta.url), "utf8");
const plazaSource = readFileSync(new URL("../components/scene/PlazaWorld.tsx", import.meta.url), "utf8");
const cameraSource = readFileSync(new URL("../components/scene/FollowCamera.tsx", import.meta.url), "utf8");
const playerSource = readFileSync(new URL("../components/scene/Player.tsx", import.meta.url), "utf8");

assert.match(sceneItemSource, /isMovementUnlocked/, "placed objects read the Admin movement lock");
assert.match(sceneItemSource, /const canMove = mode === "build" \|\| \(isAdminEditing && isMovementUnlocked\)/, "placed Admin objects move while the manual movement lock is open");
assert.doesNotMatch(sceneItemSource, /setMovementUnlocked\(false\)/, "selecting placed objects does not change the manual movement lock");
assert.match(sceneItemSource, /setObjectDragging\(true\)/, "placed object drag temporarily suppresses camera orbit");
assert.match(sceneItemSource, /setObjectDragging\(false\)/, "placed object drag restores camera orbit when it ends");

assert.match(plazaSource, /isMovementUnlocked/, "authored town assets read the Admin movement lock");
assert.match(plazaSource, /const canMove = mode === "build" \|\| \(isAdminEditing && isMovementUnlocked\)/, "authored Admin assets move while the manual movement lock is open");
assert.doesNotMatch(plazaSource, /setMovementUnlocked\(false\)/, "selecting authored assets does not change the manual movement lock");
assert.match(plazaSource, /setObjectDragging\(true\)/, "authored object drag temporarily suppresses camera orbit");
assert.match(plazaSource, /setObjectDragging\(false\)/, "authored object drag restores camera orbit when it ends");

assert.match(cameraSource, /useAdminLayoutStore\.getState\(\)\.isObjectDragging/, "only an active object drag blocks camera orbit gestures");
assert.doesNotMatch(cameraSource, /useAdminLayoutStore\.getState\(\)\.isDragEnabled/, "Admin drag mode still allows 360-degree camera orbit");
assert.match(playerSource, /useAdminLayoutStore\.getState\(\)\.isDragEnabled/, "Admin drag mode blocks player movement input");
