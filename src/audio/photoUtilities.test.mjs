import assert from "node:assert/strict";
import {
  SOUND_STORAGE_KEY,
  getStoredMuted,
  saveStoredMuted,
  soundEffectNames,
} from "./soundManager.ts";
import { createScreenshotFilename, photoFrameOptions } from "../utils/captureScreenshot.ts";

class MemoryStorage {
  values = new Map();
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, value); }
}

const storage = new MemoryStorage();
saveStoredMuted(true, storage);
assert.equal(getStoredMuted(storage), true);
saveStoredMuted(false, storage);
assert.equal(getStoredMuted(storage), false);
assert.equal(SOUND_STORAGE_KEY, "pastel-plaza-sound-muted:v1");
assert.deepEqual(soundEffectNames, [
  "collect", "questComplete", "coin", "modalOpen", "modalClose", "enter", "exit", "place", "error", "friendship",
]);
assert.deepEqual(photoFrameOptions, ["none", "cream", "sticker", "polaroid"]);
assert.equal(createScreenshotFilename(new Date("2026-07-14T12:00:00")), "my-3d-world-2026-07-14.png");

