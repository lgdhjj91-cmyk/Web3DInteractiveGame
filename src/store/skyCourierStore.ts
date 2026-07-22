import { create } from "zustand";
import { persist } from "zustand/middleware";

export type SkyCourierRewardContent = {
  dateKey: string;
  rewarded: boolean;
  bestCoins: number;
  bestScore: number;
};

type SkyCourierRewardStore = SkyCourierRewardContent & {
  claimDailyReward: (coinCount: number, now?: Date) => number;
  recordScore: (score: number) => void;
};

export function createDefaultSkyCourierReward(): SkyCourierRewardContent {
  return { dateKey: "", rewarded: false, bestCoins: 0, bestScore: 0 };
}

export function claimSkyCourierDailyReward(content: SkyCourierRewardContent, dateKey: string, coinCount: number) {
  const normalizedCoins = Math.max(0, Math.min(5, Math.floor(coinCount)));
  const isSameDay = content.dateKey === dateKey;
  const shouldAward = !isSameDay || !content.rewarded;
  return {
    content: {
      dateKey,
      rewarded: isSameDay ? content.rewarded || shouldAward : true,
      bestCoins: isSameDay ? Math.max(content.bestCoins, Math.floor(coinCount)) : Math.floor(coinCount),
      bestScore: content.bestScore,
    },
    shouldAward,
    rewardAmount: shouldAward ? 3 + normalizedCoins : 0,
  };
}

export const useSkyCourierStore = create<SkyCourierRewardStore>()(
  persist(
    (set, get) => ({
      ...createDefaultSkyCourierReward(),
      claimDailyReward: (coinCount, now = new Date()) => {
        const result = claimSkyCourierDailyReward(get(), getLocalDateKey(now), coinCount);
        set(result.content);
        return result.rewardAmount;
      },
      recordScore: (score) => {
        const current = get();
        if (score > current.bestScore) {
          set({ bestScore: score });
        }
      },
    }),
    {
      name: "pastel-plaza-sky-courier:v1",
      partialize: ({ dateKey, rewarded, bestCoins, bestScore }) => ({ dateKey, rewarded, bestCoins, bestScore }),
    },
  ),
);

function getLocalDateKey(now: Date) {
  const year = now.getFullYear();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}
