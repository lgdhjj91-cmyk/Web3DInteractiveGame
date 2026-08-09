import assert from "node:assert/strict";
import { ACHIEVEMENT_TOAST_DURATION_MS, getAchievementToastView } from "./achievementToastModel.ts";

assert.equal(getAchievementToastView([]), null, "an empty celebration queue renders no toast");
assert.deepEqual(getAchievementToastView(["first-shift", "all-aboard"]), {
  id: "first-shift",
  title: "First Day on the Job",
  description: "Complete your first town service.",
}, "the toast presents one achievement at a time in unlock order");
assert.equal(getAchievementToastView(["unknown-achievement"]), null, "unknown saved IDs cannot produce a broken toast");
assert.ok(ACHIEVEMENT_TOAST_DURATION_MS >= 3000 && ACHIEVEMENT_TOAST_DURATION_MS <= 6000, "toast stays readable without lingering indefinitely");
