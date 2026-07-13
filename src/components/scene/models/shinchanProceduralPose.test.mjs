import assert from "node:assert/strict";
import { Bone, Group } from "three";
import { applyShinchanProceduralPose, resolveShinchanPoseBones } from "./shinchanProceduralPose.ts";

const empty = resolveShinchanPoseBones(new Group());
assert.equal(empty.rightArm, null, "missing wave bones are safe");
assert.doesNotThrow(() => applyShinchanProceduralPose(empty, true, true, 0.5), "missing bones never crash poses");

const root = new Group();
for (const name of [
  "mixamorigHips",
  "mixamorigRightShoulder",
  "mixamorigRightArm",
  "mixamorigRightForeArm",
  "mixamorigRightHand",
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
assert.equal(bones.hips?.name, "mixamorigHips", "the skinned hips are resolved exactly");

applyShinchanProceduralPose(bones, true, false, 0.25);
assert.notEqual(bones.rightArm?.rotation.z, 0, "greeting raises the right arm");
assert.notEqual(bones.rightHand?.rotation.y, 0, "greeting waves the right hand");

for (const bone of root.children) {
  bone.rotation.set(0, 0, 0);
  bone.position.set(0, 0, 0);
}
applyShinchanProceduralPose(bones, false, true, 0);
assert.ok((bones.hips?.position.y ?? 0) < 0, "sitting lowers the hips");
assert.ok(Math.abs(bones.leftUpLeg?.rotation.x ?? 0) > 0.5, "sitting bends the left hip");
assert.ok(Math.abs(bones.rightLeg?.rotation.x ?? 0) > 0.5, "sitting bends the right knee");
