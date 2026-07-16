import assert from "node:assert/strict";
import {
  AnimationClip,
  Euler,
  LoopOnce,
  LoopRepeat,
  MathUtils,
  Quaternion,
  QuaternionKeyframeTrack,
} from "three";
import {
  correctShinchanAnimationClips,
  getShinchanPlaybackConfig,
} from "./shinchanAnimation.ts";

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

function quaternionForPitch(degrees) {
  return new Quaternion().setFromEuler(new Euler(MathUtils.degToRad(degrees), 0, 0)).toArray();
}

function pitchFromTrack(track) {
  return MathUtils.radToDeg(new Euler().setFromQuaternion(new Quaternion().fromArray(track.values)).x);
}

const walkNeckTrack = new QuaternionKeyframeTrack(
  "mixamorigNeck.quaternion",
  [0],
  quaternionForPitch(-13),
);
const walkHeadTrack = new QuaternionKeyframeTrack(
  "mixamorigHead.quaternion",
  [0],
  quaternionForPitch(-17),
);
const walkClip = new AnimationClip("walk", 1, [walkNeckTrack, walkHeadTrack]);
const runClip = new AnimationClip("run", 1, [
  new QuaternionKeyframeTrack("mixamorigHead.quaternion", [0], quaternionForPitch(-8)),
]);

const [correctedWalk, unchangedRun] = correctShinchanAnimationClips([walkClip, runClip]);
const correctedNeckTrack = correctedWalk.tracks.find((track) => track.name === "mixamorigNeck.quaternion");
const correctedHeadTrack = correctedWalk.tracks.find((track) => track.name === "mixamorigHead.quaternion");

assert.notEqual(correctedWalk, walkClip, "the corrected walk clip does not mutate the loaded GLB cache");
assert.equal(unchangedRun, runClip, "run remains completely unchanged");
assert.ok(Math.abs(pitchFromTrack(correctedNeckTrack) - -7) < 0.01, "walk neck pitch is brought into the natural locomotion range");
assert.ok(Math.abs(pitchFromTrack(correctedHeadTrack) - -7) < 0.01, "walk head pitch no longer pushes the chin outward");
assert.ok(Math.abs(pitchFromTrack(walkNeckTrack) - -13) < 0.01, "the source walk clip remains untouched");
