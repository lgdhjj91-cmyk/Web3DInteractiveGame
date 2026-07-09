import assert from "node:assert/strict";
import { chooseAnimalWanderTarget, createAnimalWanderState, updateAnimalWander } from "./animalWander.ts";

const home = { x: 8, z: 7 };
const radius = 1.4;

const target = chooseAnimalWanderTarget(home, radius, 0, 1);
assert.equal(target.x, home.x + radius, "target reaches the edge at full distance");
assert.equal(target.z, home.z, "zero angle target stays on z axis");

let state = createAnimalWanderState(home, { x: 9.2, z: 7 });
const firstStep = updateAnimalWander({
  state,
  home,
  radius,
  speed: 0.5,
  delta: 1,
  nextRandom: () => 0.25,
});

assert.ok(firstStep.position.x > home.x, "animal moves toward target");
assert.ok(firstStep.position.x <= home.x + radius, "animal remains inside leash radius");
assert.equal(firstStep.isMoving, true, "step reports movement while travelling");

state = createAnimalWanderState(home, { x: home.x + 0.01, z: home.z });
const arrived = updateAnimalWander({
  state,
  home,
  radius,
  speed: 1,
  delta: 1,
  nextRandom: () => 0.5,
});

assert.equal(arrived.isMoving, false, "animal pauses after reaching a nearby target");
assert.ok(arrived.waitTimer > 0, "arrival starts a short wait");

const newTarget = updateAnimalWander({
  state: { ...arrived, waitTimer: 0 },
  home,
  radius,
  speed: 1,
  delta: 0.1,
  nextRandom: () => 0.5,
});
const distanceFromHome = Math.hypot(newTarget.target.x - home.x, newTarget.target.z - home.z);
assert.ok(distanceFromHome <= radius, "new target stays inside leash radius");
