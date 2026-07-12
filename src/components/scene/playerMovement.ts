import { MathUtils } from "three";
import { cameraRelativeMoveDirection, type InputVector } from "./cameraControls.ts";

const WALK_SPEED = 4.8;
const SPRINT_SPEED = 7.2;
const JUMP_VELOCITY = 6.4;
const GRAVITY = 18;
const GROUND_Y = 0;
const TURN_DAMPING = 12;

const DEFAULT_BOUNDS = { minX: -24, maxX: 30, minZ: -18, maxZ: 25 };

export type MovementBounds = {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
};

type Position = {
  x: number;
  y: number;
  z: number;
};

export type PlayerMovementInput = InputVector & {
  sprint: boolean;
  jump: boolean;
};

export type PlayerMovementState = {
  verticalVelocity: number;
  isGrounded: boolean;
};

type UpdatePlayerMovementParams = {
  delta: number;
  yaw: number;
  input: PlayerMovementInput;
  position: Position;
  rotationY: number;
  state: PlayerMovementState;
  bounds?: MovementBounds;
};

export function createMovementState(): PlayerMovementState {
  return {
    verticalVelocity: 0,
    isGrounded: true,
  };
}

export function isPlayerInputBlocked(activeModalId: string | null) {
  return activeModalId !== null;
}

export function updatePlayerMovement({ delta, yaw, input, position, rotationY, state, bounds = DEFAULT_BOUNDS }: UpdatePlayerMovementParams) {
  const moveDirection = cameraRelativeMoveDirection(input, yaw);
  const nextPosition = { ...position };
  let nextRotationY = rotationY;
  const isMoving = moveDirection.lengthSq() > 0;

  if (isMoving) {
    const speed = input.sprint ? SPRINT_SPEED : WALK_SPEED;
    nextPosition.x = MathUtils.clamp(position.x + moveDirection.x * speed * delta, bounds.minX, bounds.maxX);
    nextPosition.z = MathUtils.clamp(position.z + moveDirection.z * speed * delta, bounds.minZ, bounds.maxZ);
    nextRotationY = MathUtils.damp(rotationY, Math.atan2(moveDirection.x, moveDirection.z), TURN_DAMPING, delta);
  }

  let verticalVelocity = state.verticalVelocity;
  let isGrounded = state.isGrounded;

  if (input.jump && isGrounded) {
    verticalVelocity = JUMP_VELOCITY;
    isGrounded = false;
  }

  if (!isGrounded) {
    nextPosition.y += verticalVelocity * delta;
    verticalVelocity -= GRAVITY * delta;

    if (nextPosition.y <= GROUND_Y) {
      nextPosition.y = GROUND_Y;
      verticalVelocity = 0;
      isGrounded = true;
    }
  }

  return {
    position: nextPosition,
    rotationY: nextRotationY,
    state: { verticalVelocity, isGrounded },
    isGrounded,
    isMoving,
  };
}
