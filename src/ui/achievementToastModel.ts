import { townAchievementsById, type TownAchievementId } from "../data/townServices.ts";

export const ACHIEVEMENT_TOAST_DURATION_MS = 4500;

export function getAchievementToastView(queue: readonly string[]) {
  const id = queue[0] as TownAchievementId | undefined;
  if (!id) return null;
  const achievement = townAchievementsById[id];
  return achievement ? { id: achievement.id, title: achievement.title, description: achievement.description } : null;
}
