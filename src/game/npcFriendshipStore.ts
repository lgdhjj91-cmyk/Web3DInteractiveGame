import { create } from "zustand";
import { npcAnimalsById } from "../data/npcAnimals.ts";
import { getTodayDateKey, recordQuestEvent } from "./questStore.ts";
import { useStickerCollectionStore } from "./stickerCollectionStore.ts";

export const FRIENDSHIP_STORAGE_KEY = "pastel-plaza-npc-friendship:v1";

export type NpcFriendshipEntry = { points: number; lastTalkDate: string };
export type NpcFriendshipState = { byNpcId: Record<string, NpcFriendshipEntry>; unlockedRewardIds: string[] };
export type NpcTalkResult = { state: NpcFriendshipState; increased: boolean; unlockedRewardIds: string[] };

type FriendshipStore = NpcFriendshipState & {
  talkToNpc: (npcId: string, now?: Date) => NpcTalkResult;
};

export const useNpcFriendshipStore = create<FriendshipStore>((set, get) => ({
  ...loadFriendshipState(),
  talkToNpc: (npcId, now) => {
    const result = talkToNpcForState(get(), npcId, now);
    if (result.increased) {
      saveFriendshipState(undefined, result.state);
      set(result.state);
      useStickerCollectionStore.getState().collectForEvent({
        type: "FRIENDSHIP_LEVEL",
        id: npcId,
        level: getFriendshipLevel(result.state.byNpcId[npcId]?.points ?? 0),
      });
    }
    recordQuestEvent("TALK_TO_ANIMAL", 1, { id: npcId });
    return result;
  },
}));

export function createDefaultFriendshipState(): NpcFriendshipState {
  return { byNpcId: {}, unlockedRewardIds: [] };
}

export function getFriendshipLevel(points: number): 1 | 3 | 5 {
  return points >= 5 ? 5 : points >= 3 ? 3 : 1;
}

export function talkToNpcForState(state: NpcFriendshipState, npcId: string, now = new Date()): NpcTalkResult {
  const npc = npcAnimalsById[npcId];
  if (!npc) return { state, increased: false, unlockedRewardIds: [] };

  const today = getTodayDateKey(now);
  const current = state.byNpcId[npcId] ?? { points: 0, lastTalkDate: "" };
  if (current.lastTalkDate === today) return { state, increased: false, unlockedRewardIds: [] };

  const points = current.points + 1;
  const newlyUnlocked = npc.unlockRewards
    .filter((reward) => reward.level === points && !state.unlockedRewardIds.includes(reward.id))
    .map((reward) => reward.id);
  const nextState = {
    byNpcId: { ...state.byNpcId, [npcId]: { points, lastTalkDate: today } },
    unlockedRewardIds: [...state.unlockedRewardIds, ...newlyUnlocked],
  };
  return { state: nextState, increased: true, unlockedRewardIds: newlyUnlocked };
}

export function loadFriendshipState(storage: Storage | undefined = getStorage()): NpcFriendshipState {
  if (!storage) return createDefaultFriendshipState();
  try {
    const value = JSON.parse(storage.getItem(FRIENDSHIP_STORAGE_KEY) ?? "null");
    return normalizeFriendshipState(value);
  } catch {
    return createDefaultFriendshipState();
  }
}

export function saveFriendshipState(storage: Pick<Storage, "setItem"> | undefined = getStorage(), state: NpcFriendshipState) {
  try { storage?.setItem(FRIENDSHIP_STORAGE_KEY, JSON.stringify(normalizeFriendshipState(state))); } catch { /* Session state still works. */ }
}

function normalizeFriendshipState(value: unknown): NpcFriendshipState {
  if (!value || typeof value !== "object") return createDefaultFriendshipState();
  const candidate = value as Partial<NpcFriendshipState>;
  const byNpcId: Record<string, NpcFriendshipEntry> = {};
  if (candidate.byNpcId && typeof candidate.byNpcId === "object") {
    for (const [id, entry] of Object.entries(candidate.byNpcId)) {
      if (!npcAnimalsById[id] || !entry || typeof entry !== "object") continue;
      const item = entry as Partial<NpcFriendshipEntry>;
      byNpcId[id] = {
        points: typeof item.points === "number" ? Math.max(0, Math.floor(item.points)) : 0,
        lastTalkDate: typeof item.lastTalkDate === "string" ? item.lastTalkDate : "",
      };
    }
  }
  return {
    byNpcId,
    unlockedRewardIds: Array.isArray(candidate.unlockedRewardIds)
      ? candidate.unlockedRewardIds.filter((id): id is string => typeof id === "string")
      : [],
  };
}

function getStorage() { return typeof window === "undefined" ? undefined : window.localStorage; }
