import type { CharacterId } from "./characterSelection";

export const CHARACTER_VISUALS: Record<CharacterId, { forwardRotationY: number }> = {
  cubone: { forwardRotationY: Math.PI },
  cat: { forwardRotationY: 0 },
  shinchan: { forwardRotationY: -Math.PI / 2 },
};
