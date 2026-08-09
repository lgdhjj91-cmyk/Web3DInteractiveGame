import assert from "node:assert/strict";
import { claimSkyCourierDailyReward, createDefaultSkyCourierReward } from "./skyCourierStore.ts";

const initial = createDefaultSkyCourierReward();
const win = claimSkyCourierDailyReward(initial, "2026-07-19", 4);
assert.equal(win.shouldAward, true, "first daily win awards coins");
assert.equal(win.rewardAmount, 7, "reward includes three finish coins plus course coins");
assert.deepEqual(win.content, { dateKey: "2026-07-19", rewarded: true, bestCoins: 4, bestScore: 0 });

const duplicate = claimSkyCourierDailyReward(win.content, "2026-07-19", 5);
assert.equal(duplicate.shouldAward, false, "same day cannot be farmed for more coins");
assert.equal(duplicate.rewardAmount, 0);
assert.equal(duplicate.content.bestCoins, 5, "replays still remember a better course score");

const nextDay = claimSkyCourierDailyReward(duplicate.content, "2026-07-20", 2);
assert.equal(nextDay.shouldAward, true, "a new local day unlocks a new reward");
assert.equal(nextDay.rewardAmount, 5);
