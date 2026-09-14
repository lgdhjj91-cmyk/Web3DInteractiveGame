import assert from "node:assert/strict";
import { createSaveGameJson, parseSaveGameJson, importSaveGame, SAVE_KEYS } from "./saveGame.ts";
import { DEFAULT_BUILD_OBJECTS } from "../data/defaultBuildLayout.ts";
import { createDefaultQuestState } from "./questStore.ts";

class MemoryStorage {
  data = new Map();
  failNextKey = null;
  getItem(key) { return this.data.get(key) ?? null; }
  setItem(key, value) {
    if (key === this.failNextKey) { this.failNextKey = null; throw new Error("Quota exceeded"); }
    this.data.set(key, value);
  }
  removeItem(key) { this.data.delete(key); }
}
const source = new MemoryStorage();
source.setItem("pastel-plaza-build-layout", JSON.stringify({ version: 6, state: { objects: DEFAULT_BUILD_OBJECTS, storedItems: { tree: 2 } } }));
source.setItem("pastel-plaza-daily-quests:v1", JSON.stringify({ ...createDefaultQuestState(), coins: 123 }));
source.setItem("pastel-plaza-sticker-collection:v1", JSON.stringify({ collectedStickerIds: ["first-steps"], completedSetIds: [], unlockedRewardIds: [] }));
source.setItem("pastel-plaza-admin-layout:v3", JSON.stringify({ passwordHash: "source-secret", overrides: { "room-collision-bed": { position: [1, 0, 2], rotationY: 0, scaleMultiplier: 1, gameplayCollider: { mode: "block", width: 2, height: 1, depth: 3, offset: [0, 0, 0], rampDirection: -1 } } } }));
source.setItem("pastel-plaza-sound-muted:v1", "true");
source.setItem("pastel-plaza-admin-session:v1", "never-export");
source.setItem("unrelated", "untouched");
const json = createSaveGameJson(source);
assert.ok(!json.includes("source-secret") && !json.includes("never-export") && !json.includes("unrelated"));
const save = parseSaveGameJson(json);
assert.equal(Object.keys(save.data).length, SAVE_KEYS.length);
const target = new MemoryStorage();
target.setItem("unrelated", "untouched");
target.setItem("pastel-plaza-admin-layout:v3", JSON.stringify({ passwordHash: "target-secret", overrides: {} }));
target.setItem("pastel-plaza-music-muted:v1", "true");
importSaveGame(target, save);
assert.equal(JSON.parse(target.getItem("pastel-plaza-daily-quests:v1")).coins, 123);
assert.equal(target.getItem("pastel-plaza-build-layout"), source.getItem("pastel-plaza-build-layout"));
assert.equal(target.getItem("pastel-plaza-sticker-collection:v1"), source.getItem("pastel-plaza-sticker-collection:v1"));
assert.equal(JSON.parse(target.getItem("pastel-plaza-admin-layout:v3")).passwordHash, "target-secret");
assert.deepEqual(JSON.parse(target.getItem("pastel-plaza-admin-layout:v3")).overrides, JSON.parse(source.getItem("pastel-plaza-admin-layout:v3")).overrides);
assert.equal(target.getItem("pastel-plaza-music-muted:v1"), null, "absent source settings replace destination settings");
assert.equal(target.getItem("unrelated"), "untouched");
assert.throws(() => parseSaveGameJson('{"userObjects":[]}'), /save|format/i);
assert.throws(() => parseSaveGameJson(JSON.stringify({ ...save, version: 999 })), /version/i);
const bad = structuredClone(save);
bad.data["pastel-plaza-build-layout"].state.objects[0].position = ["bad", 0, 0];
const before = new Map(target.data);
assert.throws(() => importSaveGame(target, bad), /invalid/i);
assert.deepEqual(target.data, before, "invalid import never writes");
const missing = structuredClone(save); delete missing.data["pastel-plaza-build-layout"];
assert.throws(() => parseSaveGameJson(JSON.stringify(missing)), /incomplete|invalid/i);
const malicious = structuredClone(save);
malicious.data["pastel-plaza-environment:v1"] = { state: { mode: "day", setMode: "broken" }, version: 0 };
assert.throws(() => parseSaveGameJson(JSON.stringify(malicious)), /invalid/i);
target.failNextKey = "pastel-plaza-sticker-collection:v1";
assert.throws(() => importSaveGame(target, save), /restored/i);
assert.deepEqual(target.data, before, "storage failure restores all old progress");
