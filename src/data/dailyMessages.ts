import { getTodayDateKey } from "../game/questStore.ts";

export const dailyMessages = [
  "Welcome back! Today is a good day to decorate your town.",
  "A hidden sticker was seen near the camp.",
  "The animals have new things to say today.",
  "Try taking a photo after sunset mode.",
  "The notice board has a fresh quote.",
];

export function getDailyMessage(now = new Date()) {
  return dailyMessages[hashDate(getTodayDateKey(now)) % dailyMessages.length];
}

function hashDate(dateKey: string) {
  return Array.from(dateKey).reduce((sum, character) => sum + character.charCodeAt(0), 0);
}
