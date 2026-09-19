import assert from "node:assert/strict";
import {
  TOWN_PROGRESS_STORAGE_KEY,
  acceptAnimalErrandForState,
  claimAnimalErrandForState,
  completeServiceForState,
  createDefaultTownProgressState,
  loadTownProgressState,
  normalizeTownProgressState,
  saveTownProgressState,
} from "./townProgressStore.ts";

class MemoryStorage {
  values = new Map();
  getItem(key) { return this.values.has(key) ? this.values.get(key) : null; }
  setItem(key, value) { this.values.set(key, value); }
}

const defaults = createDefaultTownProgressState();
assert.deepEqual(defaults, {
  picnic: { stage: 'available', spot: null, refreshments: false },
  camp: { stage: 'available', supplies: false },
  welcome: { stage: 'available', photo: false },
  concert: { stage: 'available', visitedRedHouse: false, visitedBlueHouse: false, visitedYellowHouse: false, concertPlayed: false },
  gatherings: { picnic: false, camp: false, welcome: false, concert: false },
  serviceProgressById: {},
  totalStamps: 0,
  animalErrandsByNpcId: {},
  unlockedAchievementIds: [],
  celebrationQueue: [],
});

const firstCoffee = completeServiceForState(defaults, "coffee", "2026-08-01");
assert.equal(firstCoffee.rewarded, true, "first service completion of the day pays its daily reward");
assert.equal(firstCoffee.state.totalStamps, 1, "first daily completion adds one passport stamp");
assert.equal(firstCoffee.state.serviceProgressById.coffee.completionCount, 1, "service completion is counted");
assert.deepEqual(firstCoffee.newAchievementIds, ["first-shift"], "first completion unlocks First Day on the Job");

const coffeePractice = completeServiceForState(firstCoffee.state, "coffee", "2026-08-01");
assert.equal(coffeePractice.rewarded, false, "same service and date cannot pay twice");
assert.equal(coffeePractice.state.totalStamps, 1, "practice does not add another stamp");
assert.equal(coffeePractice.state.serviceProgressById.coffee.completionCount, 2, "practice still counts as real service work for errands");

const coffeeNextDay = completeServiceForState(coffeePractice.state, "coffee", "2026-08-02");
assert.equal(coffeeNextDay.rewarded, true, "a new local date restores the service reward");
assert.equal(coffeeNextDay.state.totalStamps, 2, "the next daily reward adds a new stamp");

let mainStreet = firstCoffee.state;
mainStreet = completeServiceForState(mainStreet, "garden", "2026-08-01").state;
mainStreet = completeServiceForState(mainStreet, "clinic", "2026-08-01").state;
const mainStreetResult = completeServiceForState(mainStreet, "news-kiosk", "2026-08-01");
assert.ok(mainStreetResult.state.unlockedAchievementIds.includes("main-street-helper"), "cafe, garden, clinic, and one kiosk unlock Main Street Helper");

const trainResult = completeServiceForState(defaults, "train", "2026-08-01");
assert.deepEqual(trainResult.newAchievementIds, ["first-shift", "all-aboard"], "first station task unlocks both applicable achievements in display order");

let everyService = defaults;
for (const serviceId of ["coffee", "garden", "lost-found", "clinic", "hotel", "news-kiosk", "snack-kiosk", "postcard-kiosk", "train", "town-safety", "business-advice"]) {
  everyService = completeServiceForState(everyService, serviceId, "2026-08-01").state;
}
assert.ok(everyService.unlockedAchievementIds.includes("local-legend"), "completing every service unlocks the town-wide achievement");

const acceptedMallow = acceptAnimalErrandForState(firstCoffee.state, "animal-cow");
assert.equal(acceptedMallow.accepted, true, "an available animal errand can be accepted");
assert.deepEqual(acceptedMallow.state.animalErrandsByNpcId["animal-cow"], { status: "active", acceptedAtCompletionCount: 1 });
assert.equal(
  completeServiceForState(acceptedMallow.state, "garden", "2026-08-01").state.animalErrandsByNpcId["animal-cow"].status,
  "active",
  "an unrelated service cannot complete Mallow's errand",
);

const mallowReady = completeServiceForState(acceptedMallow.state, "coffee", "2026-08-01");
assert.equal(mallowReady.rewarded, false, "errand work can be completed after today's shop reward was already earned");
assert.equal(mallowReady.state.animalErrandsByNpcId["animal-cow"].status, "ready", "fresh linked service work readies the errand");

const claimedMallow = claimAnimalErrandForState(mallowReady.state, "animal-cow");
assert.equal(claimedMallow.rewarded, true, "ready errand pays once when claimed");
assert.equal(claimedMallow.state.animalErrandsByNpcId["animal-cow"].status, "claimed");
assert.equal(claimAnimalErrandForState(claimedMallow.state, "animal-cow").rewarded, false, "claimed errand cannot pay twice");

let deliveryClub = defaults;
for (const [npcId, serviceId] of [
  ["animal-cow", "coffee"],
  ["animal-sheep", "postcard-kiosk"],
  ["animal-pig", "clinic"],
  ["animal-llama", "train"],
  ["animal-chicken", "garden"],
]) {
  deliveryClub = acceptAnimalErrandForState(deliveryClub, npcId).state;
  deliveryClub = completeServiceForState(deliveryClub, serviceId, "2026-08-03").state;
  deliveryClub = claimAnimalErrandForState(deliveryClub, npcId).state;
}
assert.ok(deliveryClub.unlockedAchievementIds.includes("delivery-club"), "claiming all animal errands unlocks Best Friend Delivery Club");

assert.deepEqual(completeServiceForState(defaults, "unknown-service", "2026-08-01").state, defaults, "unknown service IDs are ignored");
assert.deepEqual(acceptAnimalErrandForState(defaults, "unknown-animal").state, defaults, "unknown animal IDs are ignored");
assert.deepEqual(claimAnimalErrandForState(defaults, "unknown-animal").state, defaults, "unknown animal claims are ignored");

const normalized = normalizeTownProgressState({
  serviceProgressById: {
    coffee: { completionCount: 2.9, lastCompletedDate: "2026-08-01" },
    garden: { completionCount: -5, lastCompletedDate: 4 },
    fake: { completionCount: 99, lastCompletedDate: "2026-08-01" },
  },
  totalStamps: -9,
  animalErrandsByNpcId: {
    "animal-cow": { status: "active", acceptedAtCompletionCount: 1.8 },
    "animal-pig": { status: "wrong", acceptedAtCompletionCount: 2 },
  },
  unlockedAchievementIds: ["first-shift", "first-shift", "fake"],
  celebrationQueue: ["first-shift"],
});
assert.deepEqual(normalized.serviceProgressById, {
  coffee: { completionCount: 2, lastCompletedDate: "2026-08-01" },
  garden: { completionCount: 0, lastCompletedDate: "" },
});
assert.equal(normalized.totalStamps, 0, "negative stamp totals normalize to zero");
assert.deepEqual(normalized.animalErrandsByNpcId, { "animal-cow": { status: "active", acceptedAtCompletionCount: 1 } });
assert.deepEqual(normalized.unlockedAchievementIds, ["first-shift"], "unknown and duplicate achievements are removed");
assert.deepEqual(normalized.celebrationQueue, [], "celebration notifications are never restored from storage");

const storage = new MemoryStorage();
saveTownProgressState(storage, deliveryClub);
assert.ok(storage.values.has(TOWN_PROGRESS_STORAGE_KEY), "town progress uses the exported versioned storage key");
assert.deepEqual(loadTownProgressState(storage), { ...deliveryClub, celebrationQueue: [] }, "valid progress round-trips without session notifications");
storage.setItem(TOWN_PROGRESS_STORAGE_KEY, "{bad json");
assert.deepEqual(loadTownProgressState(storage), defaults, "malformed saved progress falls back safely");
