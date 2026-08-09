import { Vector3 } from "three";

export const CAMERA_DISTANCE = Math.hypot(6.9, 10.8);
export const DEFAULT_CAMERA_PITCH = Math.atan2(6.9, 10.8);
export const MIN_CAMERA_PITCH = 0.32;
export const MAX_CAMERA_PITCH = 0.9;

const movementDirection = new Vector3();

export type InputVector = {
  x: number;
  z: number;
};

export function clampCameraPitch(pitch: number) {
  return Math.min(MAX_CAMERA_PITCH, Math.max(MIN_CAMERA_PITCH, pitch));
}

export function cameraOffsetForOrbit(yaw: number, pitch: number) {
  const clampedPitch = clampCameraPitch(pitch);
  const groundRadius = Math.cos(clampedPitch) * CAMERA_DISTANCE;
  return new Vector3(Math.sin(yaw) * groundRadius, Math.sin(clampedPitch) * CAMERA_DISTANCE, Math.cos(yaw) * groundRadius);
}

export function cameraRelativeMoveDirection(input: InputVector, yaw: number) {
  movementDirection.set(input.x * Math.cos(yaw) + input.z * Math.sin(yaw), 0, -input.x * Math.sin(yaw) + input.z * Math.cos(yaw));

  if (movementDirection.lengthSq() > 1) {
    movementDirection.normalize();
  }

  return movementDirection.clone();
}
