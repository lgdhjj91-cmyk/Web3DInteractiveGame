import assert from "node:assert/strict";
import { getDailyMessage } from "../data/dailyMessages.ts";
import { getDailyQuote } from "../data/dailyQuotes.ts";
import {
  DAILY_MESSAGE_STORAGE_KEY,
  createDefaultDailyMessageState,
  markDailyMessageReadForState,
} from "./dailyMessageStore.ts";
import { createDefaultPhotoModeState, createPhotoModeStoreState } from "./photoModeStore.ts";

const date = new Date("2026-07-14T12:00:00");
assert.equal(getDailyMessage(date), getDailyMessage(new Date("2026-07-14T23:59:00")));
assert.notEqual(getDailyMessage(date), getDailyMessage(new Date("2026-07-15T12:00:00")));
assert.equal(getDailyQuote(date), getDailyQuote(new Date("2026-07-14T18:00:00")));

const mail = markDailyMessageReadForState(createDefaultDailyMessageState(), date);
assert.equal(mail.lastReadDate, "2026-07-14");
assert.equal(DAILY_MESSAGE_STORAGE_KEY, "pastel-plaza-daily-mail:v1");

assert.deepEqual(createDefaultPhotoModeState(), {
  isActive: false,
  frame: "none",
  zoom: 1,
  cameraResetId: 0,
});
assert.equal(createPhotoModeStoreState({ frame: "polaroid" }).frame, "polaroid");

