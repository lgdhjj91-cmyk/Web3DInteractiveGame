import assert from "node:assert/strict";
import { DEFAULT_CHARACTER_ID } from "./characterSelection.ts";
import {
  GREETING_DURATION_MS,
  createShinchanActionState,
  reduceShinchanAction,
} from "./shinchanActions.ts";

assert.equal(DEFAULT_CHARACTER_ID, "shinchan", "Shinchan is the default character");
assert.equal(GREETING_DURATION_MS, 2500, "the greeting remains brief");

const initial = createShinchanActionState();
assert.deepEqual(initial, { isGreeting: true, isSitting: false }, "fresh loads start with a greeting");
assert.deepEqual(
  reduceShinchanAction(initial, { type: "greeting-timeout" }),
  { isGreeting: false, isSitting: false },
  "the greeting dismisses automatically",
);
assert.deepEqual(
  reduceShinchanAction(initial, { type: "toggle-sit", characterId: "shinchan" }),
  { isGreeting: false, isSitting: true },
  "sitting cancels the greeting",
);
assert.deepEqual(
  reduceShinchanAction({ isGreeting: false, isSitting: false }, { type: "toggle-sit", characterId: "cat" }),
  { isGreeting: false, isSitting: false },
  "other characters cannot sit",
);

for (const reason of ["movement", "jump", "scene-change", "character-change", "blocked"]) {
  assert.deepEqual(
    reduceShinchanAction({ isGreeting: true, isSitting: true }, { type: "interrupt", reason }),
    { isGreeting: false, isSitting: false },
    `${reason} cancels greeting and sitting`,
  );
}

const inactive = { isGreeting: false, isSitting: false };
assert.equal(
  reduceShinchanAction(inactive, { type: "interrupt", reason: "blocked" }),
  inactive,
  "repeated blocked frames reuse inactive state without React updates",
);
