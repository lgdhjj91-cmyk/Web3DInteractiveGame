import { getTodayDateKey } from "../game/questStore.ts";

export const dailyQuotes = [
  "Small steps build cute worlds.",
  "Talk to animals daily to grow friendship.",
  "Hidden stickers like quiet corners.",
  "Decorate first, perfect later.",
  "A cozy town starts with one bench.",
  "Take a photo when the light feels just right.",
];

export function getDailyQuote(now = new Date()) {
  const key = getTodayDateKey(now);
  const hash = Array.from(key).reduce((sum, character) => sum * 17 + character.charCodeAt(0), 7);
  return dailyQuotes[Math.abs(hash) % dailyQuotes.length];
}
