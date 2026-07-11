import { create } from "zustand";
import { persist } from "zustand/middleware";

export type DailyTicTacToeResult = "win" | "loss" | "draw";
export type DailyTicTacToeContent = { dateKey: string; result: DailyTicTacToeResult | null; rewarded: boolean };

export function createDefaultDailyTicTacToe(): DailyTicTacToeContent { return { dateKey: "", result: null, rewarded: false }; }

export function completeDailyTicTacToe(content: DailyTicTacToeContent, dateKey: string, result: DailyTicTacToeResult) {
  if (content.dateKey === dateKey && content.result) return { content, shouldAward: false };
  const shouldAward = result === "win";
  return { content: { dateKey, result, rewarded: shouldAward }, shouldAward };
}

export const useTicTacToeDailyStore = create<DailyTicTacToeContent & { complete: (dateKey: string, result: DailyTicTacToeResult) => boolean }>()(
  persist((set, get) => ({ ...createDefaultDailyTicTacToe(), complete: (dateKey, result) => { const next = completeDailyTicTacToe(get(), dateKey, result); set(next.content); return next.shouldAward; } }), { name: "pastel-plaza-tic-tac-toe:v1" })
);
