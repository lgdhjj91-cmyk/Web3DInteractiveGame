import assert from "node:assert/strict";
import { getBarnAnimalHomes, loopedMotion, smokePuffPhase } from "./worldMotion.ts";
import { riverFlowOffset } from "./worldMotion.ts";

const homes = getBarnAnimalHomes([-35.9, 0.1, 35.5]);
assert.deepEqual(homes.cow, [-32.9, 0.1, 33.5]);
assert.deepEqual(homes.llama, [-39.1, 0.1, 38]);
assert.ok(Object.values(homes).every(([x, , z]) => Math.hypot(x + 35.9, z - 35.5) < 5));
assert.equal(loopedMotion(0, 10, 4), -4);
assert.equal(loopedMotion(5, 10, 4), 0);
assert.deepEqual(smokePuffPhase(0.5), { y: 1.4, scale: 1, opacity: 0.35 });
assert.equal(riverFlowOffset(0, 0, 3), -1.5);
assert.ok(riverFlowOffset(1, 0, 3) > riverFlowOffset(0, 0, 3));
