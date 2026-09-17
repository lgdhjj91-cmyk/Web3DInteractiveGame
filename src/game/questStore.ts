import { MAIN_QUEST_REWARDS, type MainQuestId } from './campProject.ts';
import { PIANO_DAILY_REWARD, PIANO_SONGS } from "./pianoGame.ts";
import { create } from "zustand";
import {
  dailyQuestDefinitions,
  dailyQuestDefinitionsById,
  type QuestDefinition,
  type QuestEventType,
} from "../data/questDefinitions.ts";

export const QUEST_STORAGE_KEY = "pastel-plaza-daily-quests:v1";
const DAILY_QUEST_COUNT = 3;
const BUILD_ITEM_COST = 1;

export type QuestEvent = {
  type: QuestEventType;
  amount?: number;
  metadata?: Record<string, unknown>;
};

export type QuestState = {
  coins: number;
  mainQuestRewards: string[];
  pianoRewardDates: Record<string, string>;
  dailyQuestDate: string;
  selectedQuestIds: string[];
  progressByQuestId: Record<string, number>;
  claimedByQuestId: Record<string, boolean>;
  dailyQuestRerollUsed: boolean;
  dailyCoinDate: string;
  collectedDailyCoinIds: string[];
  hiddenStarDate: string;
  collectedHiddenStarIds: string[];
};

type QuestStore = QuestState & {
  initializeDailyQuests: (now?: Date) => void;
  recordQuestEvent: (eventType: QuestEventType, amount?: number, metadata?: Record<string, unknown>) => void;
  claimQuestReward: (questId: string) => void;
  spendCoinsForBuild: (cost?: number) => boolean;
  resetDailyQuests: (now?: Date) => void;
  collectDailyCoin: (coinId: string, now?: Date) => boolean;
  collectHiddenStar: (starId: string, now?: Date) => boolean;
  awardCoins: (amount: number) => void;
  claimMainQuestReward: (id: MainQuestId) => void;
  claimPianoReward: (songId: string, completedNotes: number, now?: Date) => number;
};

type StorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};

export const useQuestStore = create<QuestStore>((set, get) => ({
  ...loadQuestState(),
  initializeDailyQuests: (now) => {
    const nextState = initializeDailyQuestState(get(), now);
    saveQuestState(undefined, nextState);
    set(nextState);
  },
  recordQuestEvent: (eventType, amount, metadata) => {
    const nextState = recordQuestEventForState(initializeDailyQuestState(get()), { type: eventType, amount, metadata });
    saveQuestState(undefined, nextState);
    set(nextState);
  },
  claimQuestReward: (questId) => {
    const nextState = claimQuestRewardForState(initializeDailyQuestState(get()), questId);
    saveQuestState(undefined, nextState);
    set(nextState);
  },
  spendCoinsForBuild: (cost = BUILD_ITEM_COST) => {
    const current = initializeDailyQuestState(get());
    if (current.coins < cost) {
      set(current);
      return false;
    }

    const nextState = spendCoinsForBuild(current, cost);
    saveQuestState(undefined, nextState);
    set(nextState);
    return true;
  },
  resetDailyQuests: (now) => {
    const nextState = resetDailyQuestsForState(initializeDailyQuestState(get(), now), now);
    saveQuestState(undefined, nextState);
    set(nextState);
  },
  collectDailyCoin: (coinId, now) => {
    const current = initializeDailyQuestState(get(), now);
    const nextState = collectDailyCoinForState(current, coinId, now);
    if (nextState === current) {
      set(current);
      return false;
    }

    saveQuestState(undefined, nextState);
    set(nextState);
    return true;
  },
  collectHiddenStar: (starId, now) => {
    const current = initializeDailyQuestState(get(), now);
    const nextState = collectHiddenStarForState(current, starId, now);
    if (nextState === current) {
      set(current);
      return false;
    }

    saveQuestState(undefined, nextState);
    set(nextState);
    return true;
  },
  claimPianoReward: (songId, completedNotes, now) => {
    const current = get();
    const next = claimPianoRewardForState(current, songId, completedNotes, now);
    if (next === current) return 0;
    saveQuestState(undefined, next);
    set(next);
    return PIANO_DAILY_REWARD;
  },
  claimMainQuestReward: (id) => {
    const next = claimMainQuestRewardForState(get(), id);
    saveQuestState(undefined, next);
    set(next);
  },
  awardCoins: (amount) => {
    const nextState = awardCoinsForState(get(), amount);
    saveQuestState(undefined, nextState);
    set(nextState);
  },
}));

export function claimPianoRewardForState(state: QuestState, songId: string, completedNotes: number, now = new Date()): QuestState {
  const song = PIANO_SONGS.find(song => song.id === songId);
  const today = getTodayDateKey(now);
  if (!song || completedNotes !== song.notes.length || state.pianoRewardDates[songId] === today) return state;
  return { ...state, coins: state.coins + PIANO_DAILY_REWARD, pianoRewardDates: { ...state.pianoRewardDates, [songId]: today } };
}

export function awardCoinsForState(state: QuestState, amount: number): QuestState {
  return { ...state, coins: state.coins + Math.max(0, Math.floor(amount)) };
}

export function initializeDailyQuests(now?: Date) {
  useQuestStore.getState().initializeDailyQuests(now);
}

export function recordQuestEvent(eventType: QuestEventType, amount?: number, metadata?: Record<string, unknown>) {
  useQuestStore.getState().recordQuestEvent(eventType, amount, metadata);
}

export function claimQuestReward(questId: string) {
  useQuestStore.getState().claimQuestReward(questId);
}

export function resetDailyQuests(now?: Date) {
  useQuestStore.getState().resetDailyQuests(now);
}

export function collectHiddenStar(starId: string, now?: Date) {
  return useQuestStore.getState().collectHiddenStar(starId, now);
}

export function getTodayDateKey(now = new Date()) {
  const year = now.getFullYear();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function createDefaultQuestState(): QuestState {
  return {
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
  };
}

export function initializeDailyQuestState(state: QuestState, now = new Date()): QuestState {
  const today = getTodayDateKey(now);
  const knownSelectedQuestIds = state.selectedQuestIds.filter((id) => dailyQuestDefinitionsById[id]);

  if (state.dailyQuestDate === today && knownSelectedQuestIds.length === DAILY_QUEST_COUNT) {
    return ensureQuestMaps({ ...state, selectedQuestIds: knownSelectedQuestIds });
  }

  const selectedQuestIds = selectDailyQuestIds(today);
  return {
    coins: Math.max(0, Math.floor(state.coins)),
    mainQuestRewards: state.mainQuestRewards ?? [],
    pianoRewardDates: state.pianoRewardDates ?? {},
    dailyQuestDate: today,
    selectedQuestIds,
    progressByQuestId: Object.fromEntries(selectedQuestIds.map((id) => [id, 0])),
    claimedByQuestId: Object.fromEntries(selectedQuestIds.map((id) => [id, false])),
    dailyQuestRerollUsed: false,
    dailyCoinDate: today,
    collectedDailyCoinIds: [],
    hiddenStarDate: today,
    collectedHiddenStarIds: [],
  };
}

export function collectDailyCoinForState(state: QuestState, coinId: string, now = new Date()): QuestState {
  const today = getTodayDateKey(now);
  const collectedDailyCoinIds = state.dailyCoinDate === today ? state.collectedDailyCoinIds : [];
  if (collectedDailyCoinIds.includes(coinId)) {
    return state.dailyCoinDate === today ? state : { ...state, dailyCoinDate: today, collectedDailyCoinIds };
  }

  return {
    ...state,
    coins: state.coins + 1,
    dailyCoinDate: today,
    collectedDailyCoinIds: [...collectedDailyCoinIds, coinId],
  };
}

export function collectHiddenStarForState(state: QuestState, starId: string, now = new Date()): QuestState {
  const today = getTodayDateKey(now);
  const collectedHiddenStarIds = state.hiddenStarDate === today ? state.collectedHiddenStarIds : [];
  if (collectedHiddenStarIds.includes(starId)) {
    return state.hiddenStarDate === today ? state : { ...state, hiddenStarDate: today, collectedHiddenStarIds };
  }

  return recordQuestEventForState(
    {
      ...state,
      hiddenStarDate: today,
      collectedHiddenStarIds: [...collectedHiddenStarIds, starId],
    },
    { type: "COLLECT_STAR", metadata: { id: starId } }
  );
}

export function resetDailyQuestsForState(state: QuestState, now = new Date()): QuestState {
  const current = initializeDailyQuestState(state, now);
  if (current.dailyQuestRerollUsed) {
    return current;
  }

  const selectedQuestIds = selectDailyQuestIds(current.dailyQuestDate, DAILY_QUEST_COUNT);
  return {
    ...current,
    selectedQuestIds,
    progressByQuestId: Object.fromEntries(selectedQuestIds.map((id) => [id, 0])),
    claimedByQuestId: Object.fromEntries(selectedQuestIds.map((id) => [id, false])),
    dailyQuestRerollUsed: true,
  };
}

export function recordQuestEventForState(state: QuestState, event: QuestEvent): QuestState {
  const amount = Math.max(1, Math.floor(event.amount ?? 1));
  const progressByQuestId = { ...state.progressByQuestId };
  let changed = false;

  for (const questId of state.selectedQuestIds) {
    const quest = dailyQuestDefinitionsById[questId];
    if (!quest || !questMatchesEvent(quest, event)) {
      continue;
    }

    const currentProgress = progressByQuestId[questId] ?? 0;
    const nextProgress = Math.min(quest.target, currentProgress + amount);
    if (nextProgress !== currentProgress) {
      progressByQuestId[questId] = nextProgress;
      changed = true;
    }
  }

  return changed ? { ...state, progressByQuestId } : state;
}

export function claimQuestRewardForState(state: QuestState, questId: string): QuestState {
  const quest = dailyQuestDefinitionsById[questId];
  if (!quest || !state.selectedQuestIds.includes(questId) || state.claimedByQuestId[questId]) {
    return state;
  }

  if ((state.progressByQuestId[questId] ?? 0) < quest.target) {
    return state;
  }

  return {
    ...state,
    coins: state.coins + quest.rewardCoins,
    claimedByQuestId: {
      ...state.claimedByQuestId,
      [questId]: true,
    },
  };
}

export function spendCoinsForBuild(state: QuestState, cost = BUILD_ITEM_COST): QuestState {
  const normalizedCost = Math.max(0, Math.floor(cost));
  if (state.coins < normalizedCost) {
    return state;
  }

  return {
    ...state,
    coins: state.coins - normalizedCost,
  };
}

export function loadQuestState(storage: StorageLike | undefined = getBrowserStorage()): QuestState {
  if (!storage) {
    return createDefaultQuestState();
  }

  try {
    const raw = storage.getItem(QUEST_STORAGE_KEY);
    if (!raw) {
      return createDefaultQuestState();
    }

    return normalizeQuestState(JSON.parse(raw));
  } catch {
    return createDefaultQuestState();
  }
}

export function saveQuestState(storage: StorageLike | undefined = getBrowserStorage(), state: QuestState) {
  if (!storage) {
    return;
  }

  try {
    storage.setItem(QUEST_STORAGE_KEY, JSON.stringify(normalizeQuestState(state)));
  } catch {
    // localStorage can be unavailable or full; quests still work for the current session.
  }
}

function selectDailyQuestIds(dateKey: string, offset = 0) {
  const start = (hashDateKey(dateKey) + offset) % dailyQuestDefinitions.length;
  const ids: string[] = [];

  for (let index = 0; ids.length < DAILY_QUEST_COUNT && index < dailyQuestDefinitions.length; index += 1) {
    ids.push(dailyQuestDefinitions[(start + index) % dailyQuestDefinitions.length].id);
  }

  return ids;
}

function hashDateKey(dateKey: string) {
  return Array.from(dateKey).reduce((hash, character) => hash + character.charCodeAt(0), 0);
}

function questMatchesEvent(quest: QuestDefinition, event: QuestEvent) {
  if (quest.eventType !== event.type) {
    return false;
  }

  if (quest.metadata?.id && event.metadata?.id !== quest.metadata.id) {
    return false;
  }

  return true;
}

function ensureQuestMaps(state: QuestState): QuestState {
  const progressByQuestId = { ...state.progressByQuestId };
  const claimedByQuestId = { ...state.claimedByQuestId };

  for (const questId of state.selectedQuestIds) {
    const quest = dailyQuestDefinitionsById[questId];
    progressByQuestId[questId] = Math.max(0, Math.min(quest?.target ?? 0, Math.floor(progressByQuestId[questId] ?? 0)));
    claimedByQuestId[questId] = claimedByQuestId[questId] === true;
  }

  return {
    coins: Math.max(0, Math.floor(state.coins)),
    mainQuestRewards: state.mainQuestRewards ?? [],
    pianoRewardDates: Object.fromEntries(PIANO_SONGS.filter(song => typeof state.pianoRewardDates?.[song.id] === "string").map(song => [song.id, state.pianoRewardDates[song.id]])),
    dailyQuestDate: state.dailyQuestDate,
    selectedQuestIds: state.selectedQuestIds,
    progressByQuestId,
    claimedByQuestId,
    dailyQuestRerollUsed: state.dailyQuestRerollUsed === true,
    dailyCoinDate: state.dailyCoinDate,
    collectedDailyCoinIds: Array.isArray(state.collectedDailyCoinIds)
      ? state.collectedDailyCoinIds.filter((id): id is string => typeof id === "string")
      : [],
    hiddenStarDate: state.hiddenStarDate,
    collectedHiddenStarIds: Array.isArray(state.collectedHiddenStarIds)
      ? state.collectedHiddenStarIds.filter((id): id is string => typeof id === "string")
      : [],
  };
}

function normalizeQuestState(value: unknown): QuestState {
  const defaults = createDefaultQuestState();
  if (!value || typeof value !== "object") {
    return defaults;
  }

  const candidate = value as Partial<QuestState>;
  const selectedQuestIds = Array.isArray(candidate.selectedQuestIds)
    ? candidate.selectedQuestIds.filter((id): id is string => typeof id === "string" && Boolean(dailyQuestDefinitionsById[id]))
    : [];

  const progressByQuestId = normalizeNumberMap(candidate.progressByQuestId);
  const claimedByQuestId = normalizeBooleanMap(candidate.claimedByQuestId);

  return ensureQuestMaps({
    mainQuestRewards: Array.isArray(candidate.mainQuestRewards) ? [...new Set(candidate.mainQuestRewards.filter(id => Object.hasOwn(MAIN_QUEST_REWARDS, id)))] : [],
    pianoRewardDates: candidate.pianoRewardDates ?? {},
    coins: typeof candidate.coins === "number" && Number.isFinite(candidate.coins) ? candidate.coins : 0,
    dailyQuestDate: typeof candidate.dailyQuestDate === "string" ? candidate.dailyQuestDate : "",
    selectedQuestIds,
    progressByQuestId,
    claimedByQuestId,
    dailyQuestRerollUsed: candidate.dailyQuestRerollUsed === true,
    dailyCoinDate: typeof candidate.dailyCoinDate === "string" ? candidate.dailyCoinDate : "",
    collectedDailyCoinIds: Array.isArray(candidate.collectedDailyCoinIds)
      ? candidate.collectedDailyCoinIds.filter((id): id is string => typeof id === "string")
      : [],
    hiddenStarDate: typeof candidate.hiddenStarDate === "string" ? candidate.hiddenStarDate : "",
    collectedHiddenStarIds: Array.isArray(candidate.collectedHiddenStarIds)
      ? candidate.collectedHiddenStarIds.filter((id): id is string => typeof id === "string")
      : [],
  });
}

function normalizeNumberMap(value: unknown): Record<string, number> {
  if (!value || typeof value !== "object") {
    return {};
  }

  const entries: Array<[string, number]> = [];
  for (const [key, numberValue] of Object.entries(value as Record<string, unknown>)) {
    if (dailyQuestDefinitionsById[key] && typeof numberValue === "number" && Number.isFinite(numberValue)) {
      entries.push([key, numberValue]);
    }
  }

  return Object.fromEntries(entries);
}

function normalizeBooleanMap(value: unknown) {
  if (!value || typeof value !== "object") {
    return {};
  }

  return Object.fromEntries(
    Object.entries(value as Record<string, unknown>)
      .filter(([key]) => dailyQuestDefinitionsById[key])
      .map(([key, booleanValue]) => [key, booleanValue === true])
  );
}

function getBrowserStorage(): StorageLike | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }

  return window.localStorage;
}

export function claimMainQuestRewardForState(state: QuestState, id: MainQuestId): QuestState {
  if (!Object.hasOwn(MAIN_QUEST_REWARDS, id) || state.mainQuestRewards.includes(id)) return state;
  return { ...state, coins: state.coins + MAIN_QUEST_REWARDS[id], mainQuestRewards: [...state.mainQuestRewards, id] };
}
