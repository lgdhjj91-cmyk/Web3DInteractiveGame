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

type RotationSnapshot = { x: number; y: number; z: number };

export type ShinchanSittingPose = {
  hipsY: number | null;
  leftUpLeg: RotationSnapshot | null;
  leftLeg: RotationSnapshot | null;
  rightUpLeg: RotationSnapshot | null;
  rightLeg: RotationSnapshot | null;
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

export function captureShinchanSittingPose(bones: ShinchanPoseBones): ShinchanSittingPose {
  return {
    hipsY: bones.hips?.position.y ?? null,
    leftUpLeg: captureRotation(bones.leftUpLeg),
    leftLeg: captureRotation(bones.leftLeg),
    rightUpLeg: captureRotation(bones.rightUpLeg),
    rightLeg: captureRotation(bones.rightLeg),
  };
}

export function applyShinchanProceduralPose(
  bones: ShinchanPoseBones,
  isGreeting: boolean,
  isSitting: boolean,
  elapsedTime: number,
  sittingPose: ShinchanSittingPose | null = null,
) {
  if (isGreeting) {
    if (bones.leftShoulder) bones.leftShoulder.rotation.z += -0.45 + Math.sin(elapsedTime * 8) * 0.22;
    if (bones.leftArm) bones.leftArm.rotation.y -= 1.5;
    if (bones.leftForeArm) bones.leftForeArm.rotation.x -= 0.7;
    if (bones.leftHand) bones.leftHand.rotation.y += Math.sin(elapsedTime * 8) * 0.35;
  }

  if (isSitting && sittingPose) {
    if (bones.hips && sittingPose.hipsY !== null) bones.hips.position.y = sittingPose.hipsY - 30;
    applyRotation(bones.leftUpLeg, sittingPose.leftUpLeg, -1.2, 0.35, -0.38);
    applyRotation(bones.rightUpLeg, sittingPose.rightUpLeg, -1.2, -0.35, 0.38);
    applyRotation(bones.leftLeg, sittingPose.leftLeg, 0.55, 0.12, -0.18);
    applyRotation(bones.rightLeg, sittingPose.rightLeg, 0.55, -0.12, 0.18);
  }
}

function captureRotation(bone: Bone | null): RotationSnapshot | null {
  return bone ? { x: bone.rotation.x, y: bone.rotation.y, z: bone.rotation.z } : null;
}

function applyRotation(
  bone: Bone | null,
  snapshot: RotationSnapshot | null,
  deltaX: number,
  deltaY: number,
  deltaZ: number,
) {
  if (!bone || !snapshot) return;
  bone.rotation.x = snapshot.x + deltaX;
  bone.rotation.y = snapshot.y + deltaY;
  bone.rotation.z = snapshot.z + deltaZ;
}

function findBone(root: Object3D, name: string) {
  const object = root.getObjectByName(name);
  return object instanceof Bone ? object : null;
}
