export const CHARACTER_IDS = ["cubone", "cat", "shinchan"] as const;

export type CharacterId = (typeof CHARACTER_IDS)[number];

export const DEFAULT_CHARACTER_ID: CharacterId = "shinchan";

export function getNextCharacterId(currentCharacterId: CharacterId): CharacterId {
  const currentIndex = CHARACTER_IDS.indexOf(currentCharacterId);
  return CHARACTER_IDS[(currentIndex + 1) % CHARACTER_IDS.length];
}
