import { Bone, type Object3D } from "three";

export type ShinchanPoseBones = {
  hips: Bone | null;
  rightShoulder: Bone | null;
  rightArm: Bone | null;
  rightForeArm: Bone | null;
  rightHand: Bone | null;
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
    if (bones.rightShoulder) bones.rightShoulder.rotation.z -= 0.28;
    if (bones.rightArm) bones.rightArm.rotation.z -= 1.7;
    if (bones.rightForeArm) bones.rightForeArm.rotation.x += 0.45;
    if (bones.rightHand) bones.rightHand.rotation.y += Math.sin(elapsedTime * 10) * 0.55;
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
