import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const touchControls = readFileSync(new URL("./TouchControls.tsx", import.meta.url), "utf8");
const app = readFileSync(new URL("../../App.tsx", import.meta.url), "utf8");
const player = readFileSync(new URL("../scene/Player.tsx", import.meta.url), "utf8");
const shinchanModel = readFileSync(new URL("../scene/models/ShinchanModel.tsx", import.meta.url), "utf8");

assert.match(touchControls, /aria-label="Sit"/, "mobile controls expose a Sit action");
assert.match(touchControls, /requestSit/, "the Sit control dispatches a store request");
assert.match(touchControls, /Drag with 2 fingers/, "mobile controls explain the camera gesture");
assert.match(app, /PlayerControlHint/, "the app renders keyboard guidance");
assert.match(player, /event\.code === "KeyX"/, "X toggles the sitting pose");
assert.match(player, /isGreeting=\{shinchanAction\.isGreeting\}/, "Player passes greeting state to Shinchan");
assert.match(player, /isSitting=\{shinchanAction\.isSitting\}/, "Player passes sitting state to Shinchan");
assert.doesNotMatch(player, /setTimeout/, "the Player does not start greeting time before the model loads");
assert.match(shinchanModel, /GREETING_DURATION_MS/, "the mounted Shinchan model owns greeting duration");
assert.match(shinchanModel, /onGreetingComplete/, "the mounted model dismisses its greeting");
assert.match(shinchanModel, /isReady && isGreeting/, "the bubble waits until the rig is visible");
