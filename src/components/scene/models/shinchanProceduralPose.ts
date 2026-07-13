import { Bone, type Object3D } from "three";

export type ShinchanPoseBones = {
  hips: Bone | null;
  rightShoulder: Bone | null;
  rightArm: Bone | null;
  rightForeArm: Bone | null;
  rightHand: Bone | null;
  leftShoulder: Bone | null;
  leftArm: Bone | null;
  leftForeArm: Bone | null;
  leftHand: Bone | null;
  leftUpLeg: Bone | null;
  leftLeg: Bone | null;
  rightUpLeg: Bone | null;
  rightLeg: Bone | null;
};

export function resolveShinchanPoseBones(root: Object3D): ShinchanPoseBones {
  return {
    hips: findBone(root, "mixamorigHips"),
    rightShoulder: findBone(root, "mixamorigRightShoulder"),
    rightArm: findBone(root, "mixamorigRightArm"),
    rightForeArm: findBone(root, "mixamorigRightForeArm"),
    rightHand: findBone(root, "mixamorigRightHand"),
    leftShoulder: findBone(root, "mixamorigLeftShoulder"),
    leftArm: findBone(root, "mixamorigLeftArm"),
    leftForeArm: findBone(root, "mixamorigLeftForeArm"),
    leftHand: findBone(root, "mixamorigLeftHand"),
    leftUpLeg: findBone(root, "mixamorigLeftUpLeg"),
    leftLeg: findBone(root, "mixamorigLeftLeg"),
    rightUpLeg: findBone(root, "mixamorigRightUpLeg"),
    rightLeg: findBone(root, "mixamorigRightLeg"),
  };
}

export function applyShinchanProceduralPose(
  bones: ShinchanPoseBones,
  isGreeting: boolean,
  isSitting: boolean,
  elapsedTime: number,
) {
  if (isGreeting) {
    if (bones.leftShoulder) bones.leftShoulder.rotation.z += -0.45 + Math.sin(elapsedTime * 8) * 0.22;
    if (bones.leftArm) bones.leftArm.rotation.y -= 1.5;
    if (bones.leftForeArm) bones.leftForeArm.rotation.x -= 0.7;
    if (bones.leftHand) bones.leftHand.rotation.y += Math.sin(elapsedTime * 8) * 0.35;
  }

  if (isSitting) {
    if (bones.hips) bones.hips.position.y -= 70;
    if (bones.leftUpLeg) bones.leftUpLeg.rotation.x -= 1.2;
    if (bones.rightUpLeg) bones.rightUpLeg.rotation.x -= 1.2;
    if (bones.leftLeg) bones.leftLeg.rotation.x += 1.45;
    if (bones.rightLeg) bones.rightLeg.rotation.x += 1.45;
  }
}

function findBone(root: Object3D, name: string) {
  const object = root.getObjectByName(name);
  return object instanceof Bone ? object : null;
}
