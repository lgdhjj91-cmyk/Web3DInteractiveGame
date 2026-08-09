import assert from "node:assert/strict";
import { cloudDriftPosition, getBarnAnimalHomes, loopedMotion, smokePuffPhase } from "./worldMotion.ts";
import { riverFlowOffset } from "./worldMotion.ts";

const homes = getBarnAnimalHomes([-35.9, 0.1, 35.5]);
assert.deepEqual(homes.cow, [-32.9, 0.1, 33.5]);
assert.deepEqual(homes.llama, [-39.1, 0.1, 38]);
assert.deepEqual(homes.chicken, [-34.5, 0.1, 39.1]);
assert.ok(Object.values(homes).every(([x, , z]) => Math.hypot(x + 35.9, z - 35.5) < 5));
assert.equal(loopedMotion(0, 10, 4), -4);
assert.equal(loopedMotion(5, 10, 4), 0);
assert.deepEqual(smokePuffPhase(0.5), { y: 1.4, scale: 1, opacity: 0.35 });
assert.equal(riverFlowOffset(0, 0, 3), -1.5);
assert.ok(riverFlowOffset(1, 0, 3) > riverFlowOffset(0, 0, 3));

const cloudConfig = { minX: -44, maxX: 44, baseY: 5, speed: 0.8, phase: 11, bobAmplitude: 0.16 };
assert.deepEqual(cloudDriftPosition(0, cloudConfig), [-33, 5 + Math.sin(11) * 0.16]);
assert.ok(cloudDriftPosition(10, cloudConfig)[0] > cloudDriftPosition(0, cloudConfig)[0], "clouds drift steadily across the sky");
assert.ok(Math.abs(cloudDriftPosition(200, cloudConfig)[1] - 5) <= 0.16, "cloud vertical motion remains gentle");
assert.ok(cloudDriftPosition(97, cloudConfig)[0] < -40, "cloud wrapping happens beyond the visible town edge");
