import type { Vec3 } from "../types";

export type DailyCoinSpawn = {
  id: string;
  position: Vec3;
};

const COIN_SPAWN_CANDIDATES: Vec3[] = [
  [-2.8, 1.35, 5.6],
  [2.7, 1.35, 4.8],
  [7.6, 1.35, -1.8],
  [11.2, 1.35, 2.9],
  [-8.5, 1.35, -6.3],
  [-18.7, 1.35, 7.9],
  [-31.7, 1.35, 16.2],
  [-36.4, 1.35, 22.1],
];

export function getDailyCoinSpawns(dateKey: string, count = 5): DailyCoinSpawn[] {
  const start = hashDateKey(dateKey) % COIN_SPAWN_CANDIDATES.length;
  const spawns: DailyCoinSpawn[] = [];

  for (let index = 0; index < Math.min(count, COIN_SPAWN_CANDIDATES.length); index += 1) {
    const candidateIndex = (start + index * 3) % COIN_SPAWN_CANDIDATES.length;
    spawns.push({
      id: `daily-coin-${dateKey}-${candidateIndex}`,
      position: [...COIN_SPAWN_CANDIDATES[candidateIndex]],
    });
  }

  return spawns;
}

function hashDateKey(dateKey: string) {
  return Array.from(dateKey).reduce((hash, character) => hash + character.charCodeAt(0), 0);
}
