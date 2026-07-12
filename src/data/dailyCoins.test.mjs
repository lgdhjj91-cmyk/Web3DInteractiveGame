import assert from "node:assert/strict";
import { getDailyCoinSpawns } from "./dailyCoins.ts";

const today = getDailyCoinSpawns("2026-07-10");
const sameDay = getDailyCoinSpawns("2026-07-10");
const nextDay = getDailyCoinSpawns("2026-07-11");

assert.equal(today.length, 5, "five daily coins spawn by default");
assert.equal(new Set(today.map((spawn) => spawn.id)).size, today.length, "daily coin ids are unique");
assert.deepEqual(today, sameDay, "daily coin spawns are stable for the same date");
assert.notDeepEqual(today, nextDay, "daily coin spawns rotate by date");

for (const spawn of today) {
  assert.equal(spawn.position[1], 1.35, "coins float high enough to require a jump");
}
