import { create } from "zustand";
import { getTodayDateKey } from "./questStore.ts";

export const DAILY_MESSAGE_STORAGE_KEY = "pastel-plaza-daily-mail:v1";
export type DailyMessageState = { lastReadDate: string };
type DailyMessageStore = DailyMessageState & { markRead: (now?: Date) => void; isUnread: (now?: Date) => boolean };

export const useDailyMessageStore = create<DailyMessageStore>((set, get) => ({
  ...loadDailyMessageState(),
  markRead: (now) => {
    const state = markDailyMessageReadForState(get(), now);
    saveDailyMessageState(state);
    set(state);
  },
  isUnread: (now) => get().lastReadDate !== getTodayDateKey(now),
}));

export function createDefaultDailyMessageState(): DailyMessageState { return { lastReadDate: "" }; }
export function markDailyMessageReadForState(_state: DailyMessageState, now = new Date()): DailyMessageState { return { lastReadDate: getTodayDateKey(now) }; }

function loadDailyMessageState(): DailyMessageState {
  if (typeof window === "undefined") return createDefaultDailyMessageState();
  try {
    const value = JSON.parse(window.localStorage.getItem(DAILY_MESSAGE_STORAGE_KEY) ?? "null");
    return { lastReadDate: typeof value?.lastReadDate === "string" ? value.lastReadDate : "" };
  } catch { return createDefaultDailyMessageState(); }
}

function saveDailyMessageState(state: DailyMessageState) {
  try { window.localStorage.setItem(DAILY_MESSAGE_STORAGE_KEY, JSON.stringify(state)); } catch { /* Session state still works. */ }
}
