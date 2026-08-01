import assert from "node:assert/strict";
import { townServicesById } from "../data/townServices.ts";
import {
  acceptAnimalErrandForState,
  claimAnimalErrandForState,
  completeServiceForState,
  createDefaultTownProgressState,
} from "../game/townProgressStore.ts";
import { getAnimalErrandClaimReward, getAnimalErrandView } from "./animalErrandUi.ts";

const available = getAnimalErrandView(createDefaultTownProgressState(), "animal-cow");
assert.equal(available.status, "available", "an untouched animal shows its available errand");
assert.equal(available.actionLabel, "Accept errand");
assert.ok(available.message.includes("Mina"), "available state uses the animal's authored request");

const acceptedState = acceptAnimalErrandForState(createDefaultTownProgressState(), "animal-cow").state;
const active = getAnimalErrandView(acceptedState, "animal-cow");
assert.equal(active.status, "active");
assert.equal(active.actionLabel, null, "active state guides travel instead of offering an early claim");
assert.ok(active.destination.includes(townServicesById.coffee.name), "active state names the exact destination");

const readyState = completeServiceForState(acceptedState, "coffee", "2026-08-01").state;
const ready = getAnimalErrandView(readyState, "animal-cow");
assert.equal(ready.status, "ready");
assert.equal(ready.actionLabel, "Claim delivery reward");

const claimedState = claimAnimalErrandForState(readyState, "animal-cow").state;
const claimed = getAnimalErrandView(claimedState, "animal-cow");
assert.equal(claimed.status, "claimed");
assert.equal(claimed.actionLabel, null);
assert.ok(claimed.message.includes("warmer"), "claimed state keeps the animal's thank-you dialogue");

assert.deepEqual(getAnimalErrandClaimReward(true, "animal-cow"), {
  coins: 2,
  questEvent: { type: "COMPLETE_ANIMAL_ERRAND", amount: 1, metadata: { id: "animal-cow" } },
}, "a successful claim maps to the shared coin and quest rewards");
assert.deepEqual(getAnimalErrandClaimReward(false, "animal-cow"), { coins: 0, questEvent: null }, "an invalid repeat claim has no side effects");
assert.equal(getAnimalErrandView(createDefaultTownProgressState(), "missing"), null, "unknown animals do not render an errand panel");
