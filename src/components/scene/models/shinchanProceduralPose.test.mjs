import assert from "node:assert/strict";
import { Bone, Group } from "three";
import {
  applyShinchanProceduralPose,
  captureShinchanSittingPose,
  resolveShinchanPoseBones,
} from "./shinchanProceduralPose.ts";

const empty = resolveShinchanPoseBones(new Group());
assert.equal(empty.rightArm, null, "missing wave bones are safe");
assert.equal(empty.leftArm, null, "missing left wave bones are safe");
assert.doesNotThrow(() => applyShinchanProceduralPose(empty, true, true, 0.5), "missing bones never crash poses");

const root = new Group();
for (const name of [
  "mixamorigHips",
  "mixamorigRightShoulder",
  "mixamorigRightArm",
  "mixamorigRightForeArm",
  "mixamorigRightHand",
  "mixamorigLeftShoulder",
  "mixamorigLeftArm",
  "mixamorigLeftForeArm",
  "mixamorigLeftHand",
  "mixamorigLeftUpLeg",
  "mixamorigLeftLeg",
  "mixamorigRightUpLeg",
  "mixamorigRightLeg",
]) {
  const bone = new Bone();
  bone.name = name;
  root.add(bone);
}

const bones = resolveShinchanPoseBones(root);
assert.equal(bones.rightArm?.name, "mixamorigRightArm", "the skinned right arm is resolved exactly");
assert.equal(bones.leftArm?.name, "mixamorigLeftArm", "the skinned left arm is resolved exactly");
assert.equal(bones.hips?.name, "mixamorigHips", "the skinned hips are resolved exactly");

applyShinchanProceduralPose(bones, true, false, 0.25);
const firstWaveAngle = bones.leftShoulder?.rotation.z ?? 0;
assert.ok((bones.leftArm?.rotation.y ?? 0) < -1, "greeting raises the visible left arm");
assert.notEqual(bones.leftHand?.rotation.y, 0, "greeting waves the left hand");

for (const bone of root.children) bone.rotation.set(0, 0, 0);
applyShinchanProceduralPose(bones, true, false, 0.65);
assert.notEqual(bones.leftShoulder?.rotation.z, firstWaveAngle, "greeting visibly sweeps the raised arm");

for (const bone of root.children) {
  bone.rotation.set(0, 0, 0);
  bone.position.set(0, 0, 0);
}
const sittingPose = captureShinchanSittingPose(bones);
applyShinchanProceduralPose(bones, false, true, 0, sittingPose);
assert.ok(
  (bones.hips?.position.y ?? 0) >= -35 && (bones.hips?.position.y ?? 0) <= -25,
  "sitting plants the hips within the visible ground range",
);
assert.ok(Math.abs(bones.leftUpLeg?.rotation.x ?? 0) > 0.5, "sitting bends the left hip");
assert.ok(
  (bones.rightLeg?.rotation.x ?? 0) >= 0.4 && (bones.rightLeg?.rotation.x ?? 0) <= 0.8,
  "sitting bends the right knee without tucking the foot underneath",
);
assert.ok((bones.leftUpLeg?.rotation.z ?? 0) < -0.2, "sitting separates the left knee outward");
assert.ok((bones.rightUpLeg?.rotation.z ?? 0) > 0.2, "sitting separates the right knee outward");
assert.ok((bones.leftUpLeg?.rotation.y ?? 0) > 0.2, "sitting turns the left thigh visibly outward");
assert.ok((bones.rightUpLeg?.rotation.y ?? 0) < -0.2, "sitting turns the right thigh visibly outward");
assert.ok((bones.leftLeg?.rotation.z ?? 0) < -0.1, "sitting keeps the left foot visible and apart");
assert.ok((bones.rightLeg?.rotation.z ?? 0) > 0.1, "sitting keeps the right foot visible and apart");

const stableSittingTransforms = {
  hipsY: bones.hips?.position.y,
  leftHipX: bones.leftUpLeg?.rotation.x,
  leftHipZ: bones.leftUpLeg?.rotation.z,
  rightHipX: bones.rightUpLeg?.rotation.x,
  rightHipZ: bones.rightUpLeg?.rotation.z,
};
bones.hips.position.y = 500;
bones.leftUpLeg.rotation.set(2, 2, 2);
bones.rightUpLeg.rotation.set(-2, -2, -2);
applyShinchanProceduralPose(bones, false, true, 1, sittingPose);
assert.deepEqual(
  {
    hipsY: bones.hips?.position.y,
    leftHipX: bones.leftUpLeg?.rotation.x,
    leftHipZ: bones.leftUpLeg?.rotation.z,
    rightHipX: bones.rightUpLeg?.rotation.x,
    rightHipZ: bones.rightUpLeg?.rotation.z,
  },
  stableSittingTransforms,
  "sitting reapplies absolute transforms instead of accumulating mixer movement",
);
