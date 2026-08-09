import assert from "node:assert/strict";
import {
  SKY_COURIER_COURSE,
  createSkyCourierState,
  startSkyCourier,
  stepSkyCourier,
} from "./skyCourierGame.ts";

let flight = startSkyCourier(createSkyCourierState());
const initialY = flight.balloonY;
for (let frame = 0; frame < 20; frame += 1) flight = stepSkyCourier(flight, 1 / 60, true);
assert.ok(flight.balloonY < initialY, "holding heat raises the balloon");

const heatedY = flight.balloonY;
for (let frame = 0; frame < 30; frame += 1) flight = stepSkyCourier(flight, 1 / 60, false);
assert.ok(flight.balloonY > heatedY, "releasing heat lets the balloon descend");

const firstCoin = SKY_COURIER_COURSE.coins[0];
const coinApproach = {
  ...startSkyCourier(createSkyCourierState()),
  balloonY: firstCoin.y,
  distance: firstCoin.distance - 0.1,
};
const collected = stepSkyCourier(coinApproach, 1 / 60, false);
assert.deepEqual(collected.collectedCoinIds, [firstCoin.id], "flying through a coin collects it once");

const firstGate = SKY_COURIER_COURSE.gates[0];
const unsafeGateApproach = {
  ...startSkyCourier(createSkyCourierState()),
  balloonY: 0.08,
  distance: firstGate.distance - 0.1,
};
assert.equal(stepSkyCourier(unsafeGateApproach, 1 / 60, false).status, "lost", "touching a cloud gate ends the flight");

const finishApproach = {
  ...startSkyCourier(createSkyCourierState()),
  balloonY: 0.5,
  distance: SKY_COURIER_COURSE.finishDistance - 0.1,
};
assert.equal(stepSkyCourier(finishApproach, 1 / 60, false).status, "won", "reaching the finish wins the course");

const ready = createSkyCourierState();
assert.equal(stepSkyCourier(ready, 1, true), ready, "ready games do not advance before start");
