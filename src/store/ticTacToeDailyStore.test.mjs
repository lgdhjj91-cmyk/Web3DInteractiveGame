import assert from "node:assert/strict";
import { completeDailyTicTacToe, createDefaultDailyTicTacToe } from "./ticTacToeDailyStore.ts";

const initial = createDefaultDailyTicTacToe();
const win = completeDailyTicTacToe(initial, "2026-07-12", "win");
assert.equal(win.shouldAward, true);
assert.deepEqual(win.content, { dateKey: "2026-07-12", result: "win", rewarded: true });
const duplicate = completeDailyTicTacToe(win.content, "2026-07-12", "win");
assert.equal(duplicate.shouldAward, false, "same date cannot reward twice");
const nextDay = completeDailyTicTacToe(win.content, "2026-07-13", "draw");
assert.equal(nextDay.content.result, "draw", "next date unlocks one new result");
