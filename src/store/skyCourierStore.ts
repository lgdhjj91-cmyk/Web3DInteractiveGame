import { create } from "zustand";
import { persist } from "zustand/middleware";

export type SkyCourierRewardContent = {
  dateKey: string;
  rewarded: boolean;
  bestCoins: number;
};

type SkyCourierRewardStore = SkyCourierRewardContent & {
  claimDailyReward: (coinCount: number, now?: Date) => number;
};

export function createDefaultSkyCourierReward(): SkyCourierRewardContent {
  return { dateKey: "", rewarded: false, bestCoins: 0 };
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
    }),
    {
      name: "pastel-plaza-sky-courier:v1",
      partialize: ({ dateKey, rewarded, bestCoins }) => ({ dateKey, rewarded, bestCoins }),
    },
  ),
);

function getLocalDateKey(now: Date) {
  const year = now.getFullYear();
  const month = `${now.getMonth() + 1}`.padStart(2, "0");
  const day = `${now.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
}
