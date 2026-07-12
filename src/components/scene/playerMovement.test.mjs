import assert from "node:assert/strict";
import { createMovementState, isPlayerInputBlocked, updatePlayerMovement } from "./playerMovement.ts";

const EPSILON = 0.0001;

assert.equal(isPlayerInputBlocked(null), false, "player input remains active without a modal");
assert.equal(isPlayerInputBlocked("gallery"), true, "an open modal blocks player input");

function assertClose(actual, expected, message) {
  assert.ok(Math.abs(actual - expected) < EPSILON, `${message}: expected ${expected}, got ${actual}`);
}

const idleState = createMovementState();

const walking = updatePlayerMovement({
  delta: 1,
  yaw: 0,
  input: { x: 0, z: -1, sprint: false, jump: false },
  position: { x: 0, y: 0, z: 0 },
  rotationY: 0,
  state: idleState,
});

assertClose(walking.position.z, -4.8, "walk speed matches existing movement");
assert.equal(walking.isMoving, true, "walking reports movement");

const sprinting = updatePlayerMovement({
  delta: 1,
  yaw: 0,
  input: { x: 0, z: -1, sprint: true, jump: false },
  position: { x: 0, y: 0, z: 0 },
  rotationY: 0,
  state: createMovementState(),
});

assert.ok(sprinting.position.z < walking.position.z, "sprint moves farther than walk");

let jumpingState = createMovementState();
const jumpStart = updatePlayerMovement({
  delta: 0.1,
  yaw: 0,
  input: { x: 0, z: 0, sprint: false, jump: true },
  position: { x: 0, y: 0, z: 0 },
  rotationY: 0,
  state: jumpingState,
});

assert.ok(jumpStart.position.y > 0, "jump lifts the player");
assert.equal(jumpStart.isGrounded, false, "jump leaves the ground");

jumpingState = jumpStart.state;
let falling = jumpStart;
for (let i = 0; i < 120; i += 1) {
  falling = updatePlayerMovement({
    delta: 1 / 60,
    yaw: 0,
    input: { x: 0, z: 0, sprint: false, jump: false },
    position: falling.position,
    rotationY: falling.rotationY,
    state: jumpingState,
  });
  jumpingState = falling.state;
}

assertClose(falling.position.y, 0, "jump returns to ground");
assert.equal(falling.isGrounded, true, "landing restores grounded state");
