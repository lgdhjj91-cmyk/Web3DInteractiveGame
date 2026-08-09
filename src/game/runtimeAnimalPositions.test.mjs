import assert from "node:assert/strict";
import {
  clearRuntimeAnimalPositions,
  getRuntimeAnimalPosition,
  removeRuntimeAnimalPosition,
  setRuntimeAnimalPosition,
} from "./runtimeAnimalPositions.ts";

clearRuntimeAnimalPositions();
setRuntimeAnimalPosition("animal-chicken", -34.5, 0.05, 32);

assert.deepEqual(
  getRuntimeAnimalPosition("animal-chicken"),
  [-34.5, 0.05, 32],
  "the visible animal position is available to proximity checks",
);

const returned = getRuntimeAnimalPosition("animal-chicken");
if (returned) returned[0] = 999;
assert.deepEqual(
  getRuntimeAnimalPosition("animal-chicken"),
  [-34.5, 0.05, 32],
  "callers cannot mutate the registry through a returned tuple",
);

removeRuntimeAnimalPosition("animal-chicken");
assert.equal(getRuntimeAnimalPosition("animal-chicken"), undefined, "unmounted animals leave the registry");
