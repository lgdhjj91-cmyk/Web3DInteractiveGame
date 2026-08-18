import { MathUtils } from "three";
import {
  getGameplaySupportHeight,
  resolveHorizontalGameplayMovement,
  type GameplaySurface,
} from "../../game/gameplaySurfaces.ts";
import { cameraRelativeMoveDirection, type InputVector } from "./cameraControls.ts";

const WALK_SPEED = 4.8;
const SPRINT_SPEED = 7.2;
const JUMP_VELOCITY = 6.4;
const GRAVITY = 18;
const GROUND_Y = 0;
const TURN_DAMPING = 12;
const PLAYER_RADIUS = 0.32;
const MAX_STEP_HEIGHT = 0.48;
const MAX_GROUND_SNAP_DOWN = 0.62;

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
  surfaces?: readonly GameplaySurface[];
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

export function getMoveTargetInput(position: Pick<Position, "x" | "z">, target: InputVector) {
  const x = target.x - position.x;
  const z = target.z - position.z;
  const distance = Math.hypot(x, z);
  return distance <= 0.2 ? null : { x: x / distance, z: z / distance };
}

export function updatePlayerMovement({ delta, yaw, input, position, rotationY, state, bounds = DEFAULT_BOUNDS, surfaces = [] }: UpdatePlayerMovementParams) {
  const moveDirection = cameraRelativeMoveDirection(input, yaw);
  const nextPosition = { ...position };
  let nextRotationY = rotationY;
  const isMoving = moveDirection.lengthSq() > 0;

  if (isMoving) {
    const speed = input.sprint ? SPRINT_SPEED : WALK_SPEED;
    const desiredX = MathUtils.clamp(position.x + moveDirection.x * speed * delta, bounds.minX, bounds.maxX);
    const desiredZ = MathUtils.clamp(position.z + moveDirection.z * speed * delta, bounds.minZ, bounds.maxZ);
    const [resolvedX, resolvedZ] = resolveHorizontalGameplayMovement({
      from: [position.x, position.z],
      to: [desiredX, desiredZ],
      feetY: position.y,
      radius: PLAYER_RADIUS,
      surfaces,
      maxStepHeight: MAX_STEP_HEIGHT,
    });
    nextPosition.x = resolvedX;
    nextPosition.z = resolvedZ;
    nextRotationY = MathUtils.damp(rotationY, Math.atan2(moveDirection.x, moveDirection.z), TURN_DAMPING, delta);
  }

  let verticalVelocity = state.verticalVelocity;
  let isGrounded = state.isGrounded;

  if (input.jump && isGrounded) {
    verticalVelocity = JUMP_VELOCITY;
    isGrounded = false;
  }

  if (isGrounded) {
    const supportHeight = getGameplaySupportHeight(surfaces, nextPosition.x, nextPosition.z, position.y + MAX_STEP_HEIGHT);
    const drop = position.y - supportHeight;
    if (drop <= MAX_GROUND_SNAP_DOWN) {
      nextPosition.y = supportHeight;
    } else {
      isGrounded = false;
      verticalVelocity = 0;
    }
  }

  if (!isGrounded) {
    const previousY = nextPosition.y;
    nextPosition.y += verticalVelocity * delta;
    verticalVelocity -= GRAVITY * delta;

    const landingHeight = getGameplaySupportHeight(surfaces, nextPosition.x, nextPosition.z, previousY + 0.04);
    if (verticalVelocity <= 0 && previousY >= landingHeight - 0.04 && nextPosition.y <= landingHeight) {
      nextPosition.y = Math.max(GROUND_Y, landingHeight);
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
