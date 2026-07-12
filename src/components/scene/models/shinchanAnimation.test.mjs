import assert from "node:assert/strict";
import { LoopOnce, LoopRepeat } from "three";
import { getShinchanPlaybackConfig } from "./shinchanAnimation.ts";

assert.deepEqual(
  getShinchanPlaybackConfig("jump"),
  { loop: LoopOnce, repetitions: 1, clampWhenFinished: true },
  "jump plays once and holds its final pose",
);

for (const state of ["idle", "walk", "run"]) {
  assert.deepEqual(
    getShinchanPlaybackConfig(state),
    { loop: LoopRepeat, repetitions: Infinity, clampWhenFinished: false },
    `${state} repeats without clamping`,
  );
}
