import assert from "node:assert/strict";
import { createMovementState, getMoveTargetInput, isPlayerInputBlocked, updatePlayerMovement } from "./playerMovement.ts";

const EPSILON = 0.0001;

assert.equal(isPlayerInputBlocked(null), false, "player input remains active without a modal");
assert.equal(isPlayerInputBlocked("gallery"), true, "an open modal blocks player input");

assert.deepEqual(
  getMoveTargetInput({ x: 1, z: 1 }, { x: 4, z: 5 }),
  { x: 0.6, z: 0.8 },
  "tap-to-walk produces a normalized world direction",
);
assert.equal(
  getMoveTargetInput({ x: 1, z: 1 }, { x: 1.1, z: 1.1 }),
  null,
  "tap-to-walk stops close to the selected point",
);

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

const rampSurface = {
  id: "stairs",
  mode: "ramp",
  center: [0, 1, 0],
  rotationY: 0,
  width: 4,
  depth: 6,
  height: 2,
  rampDirection: -1,
};
const walkingOntoRamp = updatePlayerMovement({
  delta: 0.1,
  yaw: 0,
  input: { x: 0, z: -1, sprint: false, jump: false },
  position: { x: 0, y: 0, z: 3.1 },
  rotationY: 0,
  state: createMovementState(),
  surfaces: [rampSurface],
});
assert.ok(walkingOntoRamp.position.y > 0, "walking onto the low edge follows the ramp upward");
assert.equal(walkingOntoRamp.isGrounded, true, "the ramp remains grounded");

const platformSurface = {
  id: "stone",
  mode: "platform",
  center: [0, 0.5, 0],
  rotationY: 0,
  width: 2,
  depth: 2,
  height: 1,
  rampDirection: -1,
};
const landedOnPlatform = updatePlayerMovement({
  delta: 0.1,
  yaw: 0,
  input: { x: 0, z: 0, sprint: false, jump: false },
  position: { x: 0, y: 1.08, z: 0 },
  rotationY: 0,
  state: { verticalVelocity: -2, isGrounded: false },
  surfaces: [platformSurface],
});
assertClose(landedOnPlatform.position.y, 1, "falling from above lands on a standable platform");
assert.equal(landedOnPlatform.isGrounded, true, "platform landing restores grounded state");

const steppedOffPlatform = updatePlayerMovement({
  delta: 0.1,
  yaw: 0,
  input: { x: 1, z: 0, sprint: true, jump: false },
  position: { x: 1, y: 1, z: 0 },
  rotationY: 0,
  state: createMovementState(),
  surfaces: [platformSurface],
});
assert.equal(steppedOffPlatform.isGrounded, false, "leaving a raised platform begins a fall");

const wallSurface = { ...platformSurface, id: "wall", mode: "block", center: [0, 1.5, 0], width: 4, depth: 4, height: 3 };
const stoppedAtWall = updatePlayerMovement({
  delta: 0.1,
  yaw: 0,
  input: { x: 1, z: 0, sprint: false, jump: false },
  position: { x: -2.5, y: 0, z: 0 },
  rotationY: 0,
  state: createMovementState(),
  surfaces: [wallSurface],
});
assertClose(stoppedAtWall.position.x, -2.5, "solid volume prevents walking through a model");
