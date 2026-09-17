import assert from "node:assert/strict";
import { dailyQuestDefinitions } from "../data/questDefinitions.ts";
import {
  awardCoinsForState,
  QUEST_STORAGE_KEY,
  claimQuestRewardForState,
  collectDailyCoinForState,
  collectHiddenStarForState,
  createDefaultQuestState,
  getTodayDateKey,
  initializeDailyQuestState,
  loadQuestState,
  resetDailyQuestsForState,
  recordQuestEventForState,
  saveQuestState,
  spendCoinsForBuild,
} from "./questStore.ts";

class MemoryStorage {
  values = new Map();

  getItem(key) {
    return this.values.has(key) ? this.values.get(key) : null;
  }

  setItem(key, value) {
    this.values.set(key, value);
  }
}

assert.equal(getTodayDateKey(new Date("2026-07-10T23:30:00")), "2026-07-10", "date keys use the local date");
assert.ok(dailyQuestDefinitions.length >= 8, "example daily quests are defined");

const defaults = createDefaultQuestState();
assert.equal(awardCoinsForState(defaults, 2).coins, 52, "game rewards can credit two coins");
assert.deepEqual(defaults, {
  coins: 50,
  mainQuestRewards: [],
  pianoRewardDates: {},
  dailyQuestDate: "",
  selectedQuestIds: [],
  progressByQuestId: {},
  claimedByQuestId: {},
  dailyQuestRerollUsed: false,
  dailyCoinDate: "",
  collectedDailyCoinIds: [],
  hiddenStarDate: "",
  collectedHiddenStarIds: [],
});

const initialized = initializeDailyQuestState(defaults, new Date("2026-07-10T09:00:00"));
assert.equal(initialized.dailyQuestDate, "2026-07-10", "daily quests initialize for today's date");
assert.equal(initialized.selectedQuestIds.length, 3, "three quests are selected per day");
assert.equal(initialized.dailyQuestRerollUsed, false, "daily quest reroll starts available");
assert.deepEqual(
  Object.keys(initialized.progressByQuestId).sort(),
  initialized.selectedQuestIds.toSorted(),
  "selected quests receive progress entries"
);

const talkQuest = initialized.selectedQuestIds.includes("talk-to-animals")
  ? initialized
  : {
      ...initialized,
      selectedQuestIds: ["talk-to-animals", ...initialized.selectedQuestIds.slice(0, 2)],
      progressByQuestId: { ...initialized.progressByQuestId, "talk-to-animals": 0 },
      claimedByQuestId: { ...initialized.claimedByQuestId, "talk-to-animals": false },
    };

const withOneTalk = recordQuestEventForState(talkQuest, { type: "TALK_TO_ANIMAL", metadata: { id: "animal-cow" } });
assert.equal(withOneTalk.progressByQuestId["talk-to-animals"], 1, "matching events increment quest progress");

const chickenQuest = {
  ...initialized,
  selectedQuestIds: ["chicken-check-in", ...initialized.selectedQuestIds.slice(0, 2)],
  progressByQuestId: { ...initialized.progressByQuestId, "chicken-check-in": 0 },
  claimedByQuestId: { ...initialized.claimedByQuestId, "chicken-check-in": false },
};
const wrongAnimalForChickenQuest = recordQuestEventForState(chickenQuest, { type: "TALK_TO_ANIMAL", metadata: { id: "animal-cow" } });
assert.equal(wrongAnimalForChickenQuest.progressByQuestId["chicken-check-in"], 0, "another animal cannot complete Chicken Check-In");
const completedChickenQuest = recordQuestEventForState(chickenQuest, { type: "TALK_TO_ANIMAL", metadata: { id: "animal-chicken" } });
assert.equal(completedChickenQuest.progressByQuestId["chicken-check-in"], 1, "talking to the chicken completes Chicken Check-In");

const stickerStylistQuest = {
  ...initialized,
  selectedQuestIds: ["sticker-stylist", ...initialized.selectedQuestIds.slice(0, 2)],
  progressByQuestId: { ...initialized.progressByQuestId, "sticker-stylist": 0 },
  claimedByQuestId: { ...initialized.claimedByQuestId, "sticker-stylist": false },
};
const completedStickerStylist = recordQuestEventForState(stickerStylistQuest, { type: "PLACE_STICKER" });
assert.equal(completedStickerStylist.progressByQuestId["sticker-stylist"], 1, "successfully placing a sticker completes Sticker Stylist");

const townHelperQuest = {
  ...initialized,
  selectedQuestIds: ["town-helper-rounds", ...initialized.selectedQuestIds.filter((id) => id !== "town-helper-rounds").slice(0, 2)],
  progressByQuestId: { ...initialized.progressByQuestId, "town-helper-rounds": 0 },
  claimedByQuestId: { ...initialized.claimedByQuestId, "town-helper-rounds": false },
};
const oneService = recordQuestEventForState(townHelperQuest, { type: "COMPLETE_TOWN_SERVICE", metadata: { id: "coffee" } });
assert.equal(oneService.progressByQuestId["town-helper-rounds"], 1, "one rewarded service advances Town Helper Rounds");
const twoServices = recordQuestEventForState(oneService, { type: "COMPLETE_TOWN_SERVICE", metadata: { id: "garden" } });
assert.equal(twoServices.progressByQuestId["town-helper-rounds"], 2, "two rewarded services complete Town Helper Rounds");
assert.equal(
  recordQuestEventForState(twoServices, { type: "COMPLETE_TOWN_SERVICE", metadata: { id: "clinic" } }).progressByQuestId["town-helper-rounds"],
  2,
  "service quest progress is capped at its target",
);

const stationQuest = {
  ...initialized,
  selectedQuestIds: ["station-check", ...initialized.selectedQuestIds.filter((id) => id !== "station-check").slice(0, 2)],
  progressByQuestId: { ...initialized.progressByQuestId, "station-check": 0 },
  claimedByQuestId: { ...initialized.claimedByQuestId, "station-check": false },
};
assert.equal(
  recordQuestEventForState(stationQuest, { type: "COMPLETE_TOWN_SERVICE", metadata: { id: "coffee" } }).progressByQuestId["station-check"],
  0,
  "another building cannot complete Station Check",
);
assert.equal(
  recordQuestEventForState(stationQuest, { type: "COMPLETE_TOWN_SERVICE", metadata: { id: "train" } }).progressByQuestId["station-check"],
  1,
  "a rewarded train service completes Station Check",
);

const animalDeliveryQuest = {
  ...initialized,
  selectedQuestIds: ["animal-delivery", ...initialized.selectedQuestIds.filter((id) => id !== "animal-delivery").slice(0, 2)],
  progressByQuestId: { ...initialized.progressByQuestId, "animal-delivery": 0 },
  claimedByQuestId: { ...initialized.claimedByQuestId, "animal-delivery": false },
};
assert.equal(
  recordQuestEventForState(animalDeliveryQuest, { type: "COMPLETE_ANIMAL_ERRAND", metadata: { id: "animal-cow" } }).progressByQuestId["animal-delivery"],
  1,
  "claiming an animal errand completes Animal Delivery",
);

const starQuest = {
  ...initialized,
  selectedQuestIds: ["collect-hidden-stars", ...initialized.selectedQuestIds.slice(0, 2)],
  progressByQuestId: { ...initialized.progressByQuestId, "collect-hidden-stars": 0 },
  claimedByQuestId: { ...initialized.claimedByQuestId, "collect-hidden-stars": false },
};
const withOneStar = collectHiddenStarForState(starQuest, "camp-hidden-star-a", new Date("2026-07-10T10:00:00"));
assert.deepEqual(withOneStar.collectedHiddenStarIds, ["camp-hidden-star-a"], "collecting a star hides it for the rest of the day");
assert.equal(withOneStar.progressByQuestId["collect-hidden-stars"], 1, "collecting a star advances Star Finder");
assert.deepEqual(
  collectHiddenStarForState(withOneStar, "camp-hidden-star-a", new Date("2026-07-10T10:00:00")),
  withOneStar,
  "the same star cannot be collected twice on one day"
);

const completedTalk = recordQuestEventForState(withOneTalk, { type: "TALK_TO_ANIMAL", amount: 5 });
assert.equal(completedTalk.progressByQuestId["talk-to-animals"], 3, "progress is capped at the quest target");

const claimed = claimQuestRewardForState(completedTalk, "talk-to-animals");
assert.equal(claimed.coins, completedTalk.coins + 1, "claiming a completed quest grants coins");
assert.equal(claimed.claimedByQuestId["talk-to-animals"], true, "claimed status is saved");
assert.deepEqual(claimQuestRewardForState(claimed, "talk-to-animals"), claimed, "claimed quests cannot pay twice");

assert.equal(spendCoinsForBuild({ ...claimed, coins: 1 }).coins, 0, "placing a build item spends one coin");
assert.deepEqual(spendCoinsForBuild({ ...claimed, coins: 0 }), { ...claimed, coins: 0 }, "build spend is ignored without coins");

const nextDay = initializeDailyQuestState({ ...claimed, coins: 7 }, new Date("2026-07-11T01:00:00"));
assert.equal(nextDay.dailyQuestDate, "2026-07-11", "daily quests reset on the next local date");
assert.equal(nextDay.coins, 7, "coins do not reset with daily quests");
assert.equal(nextDay.selectedQuestIds.length, 3, "next day still selects three quests");
assert.equal(nextDay.dailyQuestRerollUsed, false, "daily reroll becomes available on the next day");

const rerolled = resetDailyQuestsForState({ ...initialized, coins: 5 }, new Date("2026-07-10T10:00:00"));
assert.equal(rerolled.coins, 5, "reroll keeps coins");
assert.equal(rerolled.dailyQuestRerollUsed, true, "reroll is marked used");
assert.equal(rerolled.selectedQuestIds.length, 3, "reroll still selects three quests");
assert.notDeepEqual(rerolled.selectedQuestIds, initialized.selectedQuestIds, "reroll swaps to a different daily quest set");
assert.deepEqual(resetDailyQuestsForState(rerolled, new Date("2026-07-10T10:30:00")), rerolled, "reroll can only be used once per day");

const collectedCoin = collectDailyCoinForState(initialized, "daily-coin-2026-07-10-1", new Date("2026-07-10T11:00:00"));
assert.equal(collectedCoin.coins, initialized.coins + 1, "collecting a daily coin grants one coin");
assert.deepEqual(collectedCoin.collectedDailyCoinIds, ["daily-coin-2026-07-10-1"], "collected daily coin id is tracked");
assert.deepEqual(
  collectDailyCoinForState(collectedCoin, "daily-coin-2026-07-10-1", new Date("2026-07-10T11:05:00")),
  collectedCoin,
  "same daily coin cannot be collected twice"
);

const storage = new MemoryStorage();
saveQuestState(storage, claimed);
assert.deepEqual(loadQuestState(storage), claimed, "quest state persists to localStorage");
assert.ok(storage.values.has(QUEST_STORAGE_KEY), "quest store uses the exported versioned storage key");

storage.setItem(QUEST_STORAGE_KEY, "{bad json");
assert.deepEqual(loadQuestState(storage), defaults, "invalid stored quest JSON falls back to defaults");
