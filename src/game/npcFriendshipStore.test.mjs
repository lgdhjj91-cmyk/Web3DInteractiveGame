import assert from "node:assert/strict";
import { npcAnimals } from "../data/npcAnimals.ts";
import {
  FRIENDSHIP_STORAGE_KEY,
  createDefaultFriendshipState,
  getFriendshipLevel,
  loadFriendshipState,
  saveFriendshipState,
  talkToNpcForState,
} from "./npcFriendshipStore.ts";

class MemoryStorage {
  values = new Map();
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, value); }
}

assert.equal(npcAnimals.length, 5, "every roaming barn animal receives an NPC definition");
assert.ok(npcAnimals.some((npc) => npc.id === "animal-chicken"), "the new chicken receives dialogue and friendship data");
assert.equal(getFriendshipLevel(0), 1);
assert.equal(getFriendshipLevel(3), 3);
assert.equal(getFriendshipLevel(5), 5);

const defaults = createDefaultFriendshipState();
const firstTalk = talkToNpcForState(defaults, "animal-cow", new Date("2026-07-14T08:00:00"));
assert.equal(firstTalk.state.byNpcId["animal-cow"].points, 1, "first local-day talk adds one friendship point");
assert.equal(firstTalk.increased, true);
assert.deepEqual(
  talkToNpcForState(firstTalk.state, "animal-cow", new Date("2026-07-14T20:00:00")),
  { state: firstTalk.state, increased: false, unlockedRewardIds: [] },
  "same animal cannot gain friendship twice on the same local day"
);

let state = firstTalk.state;
state = talkToNpcForState(state, "animal-cow", new Date("2026-07-15T08:00:00")).state;
const levelThree = talkToNpcForState(state, "animal-cow", new Date("2026-07-16T08:00:00"));
assert.equal(levelThree.state.byNpcId["animal-cow"].points, 3);
assert.equal(levelThree.unlockedRewardIds.length, 1, "level three unlocks exactly one configured reward");

const storage = new MemoryStorage();
saveFriendshipState(storage, levelThree.state);
assert.deepEqual(loadFriendshipState(storage), levelThree.state);
assert.ok(storage.values.has(FRIENDSHIP_STORAGE_KEY));
