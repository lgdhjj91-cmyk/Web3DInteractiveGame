import { create } from "zustand";
import {
  stickerDefinitions,
  stickerDefinitionsById,
  stickerSetsById,
  type StickerSetId,
  type StickerUnlockEvent,
} from "../data/stickerDefinitions.ts";
import { useQuestStore } from "./questStore.ts";

export const STICKER_STORAGE_KEY = "pastel-plaza-sticker-collection:v1";
export type StickerCollectionState = { collectedStickerIds: string[]; completedSetIds: StickerSetId[]; unlockedRewardIds: string[] };
export type CollectStickerResult = {
  state: StickerCollectionState;
  newlyCollected: boolean;
  newlyCollectedStickerIds: string[];
  completedSetIds: StickerSetId[];
  completedSetId?: StickerSetId;
};

type StickerCollectionStore = StickerCollectionState & {
  collectSticker: (stickerId: string) => CollectStickerResult;
  collectForEvent: (event: StickerUnlockEvent) => CollectStickerResult;
};

export const useStickerCollectionStore = create<StickerCollectionStore>((set, get) => ({
  ...loadStickerCollectionState(),
  collectSticker: (stickerId) => {
    const result = collectStickerForState(get(), stickerId);
    applyCollectionResult(result, set);
    return result;
  },
  collectForEvent: (event) => {
    const result = collectStickersForEvent(get(), event);
    applyCollectionResult(result, set);
    return result;
  },
}));

export function createDefaultStickerCollectionState(): StickerCollectionState {
  return { collectedStickerIds: [], completedSetIds: [], unlockedRewardIds: [] };
}

export function collectStickerForState(state: StickerCollectionState, stickerId: string): CollectStickerResult {
  return collectStickerIdsForState(state, [stickerId]);
}

export function collectStickersForEvent(state: StickerCollectionState, event: StickerUnlockEvent): CollectStickerResult {
  const stickerIds = stickerDefinitions
    .filter((sticker) => unlockEventMatches(sticker.unlockEvent, event))
    .map((sticker) => sticker.id);
  return collectStickerIdsForState(state, stickerIds);
}

export function getStickerSetProgress(state: StickerCollectionState, setId: StickerSetId) {
  const setStickers = stickerDefinitions.filter((item) => item.setId === setId);
  return { collected: setStickers.filter((item) => state.collectedStickerIds.includes(item.id)).length, total: setStickers.length };
}

export function loadStickerCollectionState(storage: Storage | undefined = getStorage()): StickerCollectionState {
  if (!storage) return createDefaultStickerCollectionState();
  try { return normalize(JSON.parse(storage.getItem(STICKER_STORAGE_KEY) ?? "null")); } catch { return createDefaultStickerCollectionState(); }
}

export function saveStickerCollectionState(storage: Pick<Storage, "setItem"> | undefined = getStorage(), state: StickerCollectionState) {
  try { storage?.setItem(STICKER_STORAGE_KEY, JSON.stringify(normalize(state))); } catch { /* Session state still works. */ }
}

function normalize(value: unknown): StickerCollectionState {
  if (!value || typeof value !== "object") return createDefaultStickerCollectionState();
  const candidate = value as Partial<StickerCollectionState>;
  const collectedStickerIds = Array.isArray(candidate.collectedStickerIds)
    ? candidate.collectedStickerIds.filter((id): id is string => typeof id === "string" && Boolean(stickerDefinitionsById[id]))
    : [];
  const completedSetIds = Array.isArray(candidate.completedSetIds)
    ? candidate.completedSetIds.filter((id): id is StickerSetId => typeof id === "string" && id in stickerSetsById)
    : [];
  const unlockedRewardIds = Array.isArray(candidate.unlockedRewardIds)
    ? candidate.unlockedRewardIds.filter((id): id is string => typeof id === "string")
    : [];
  return { collectedStickerIds: [...new Set(collectedStickerIds)], completedSetIds: [...new Set(completedSetIds)], unlockedRewardIds: [...new Set(unlockedRewardIds)] };
}

function collectStickerIdsForState(state: StickerCollectionState, initialStickerIds: string[]): CollectStickerResult {
  let nextState = state;
  const pendingStickerIds = [...initialStickerIds];
  const newlyCollectedStickerIds: string[] = [];
  const completedSetIds: StickerSetId[] = [];

  while (pendingStickerIds.length > 0) {
    const stickerId = pendingStickerIds.shift();
    const sticker = stickerId ? stickerDefinitionsById[stickerId] : undefined;
    if (!sticker || nextState.collectedStickerIds.includes(sticker.id)) continue;

    const collectedStickerIds = [...nextState.collectedStickerIds, sticker.id];
    newlyCollectedStickerIds.push(sticker.id);
    nextState = { ...nextState, collectedStickerIds };

    const setStickers = stickerDefinitions.filter((item) => item.setId === sticker.setId);
    const firstCompletion = setStickers.every((item) => collectedStickerIds.includes(item.id))
      && !nextState.completedSetIds.includes(sticker.setId);
    if (!firstCompletion) continue;

    const reward = stickerSetsById[sticker.setId].completionReward;
    nextState = {
      ...nextState,
      completedSetIds: [...nextState.completedSetIds, sticker.setId],
      unlockedRewardIds: reward.type === "unlock" && reward.id
        ? [...nextState.unlockedRewardIds, reward.id]
        : nextState.unlockedRewardIds,
    };
    completedSetIds.push(sticker.setId);
    pendingStickerIds.push(...stickerDefinitions
      .filter((candidate) => candidate.unlockEvent.type === "COMPLETE_SET" && candidate.unlockEvent.id === sticker.setId)
      .map((candidate) => candidate.id));
  }

  return {
    state: nextState,
    newlyCollected: newlyCollectedStickerIds.length > 0,
    newlyCollectedStickerIds,
    completedSetIds,
    completedSetId: completedSetIds[0],
  };
}

function unlockEventMatches(expected: StickerUnlockEvent, actual: StickerUnlockEvent) {
  return expected.type === actual.type
    && expected.id === actual.id
    && (expected.type !== "FRIENDSHIP_LEVEL" || (actual.level ?? 0) >= (expected.level ?? 0));
}

function applyCollectionResult(
  result: CollectStickerResult,
  set: (state: StickerCollectionState) => void
) {
  if (!result.newlyCollected) return;
  saveStickerCollectionState(undefined, result.state);
  set(result.state);
  for (const setId of result.completedSetIds) {
    const reward = stickerSetsById[setId].completionReward;
    if (reward.type === "coins") useQuestStore.getState().awardCoins(reward.amount ?? 0);
  }
}

function getStorage() { return typeof window === "undefined" ? undefined : window.localStorage; }
