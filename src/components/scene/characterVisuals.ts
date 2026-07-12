import type { CharacterId } from "./characterSelection";

// Shinchan's source mesh is a little larger than the other selectable characters.
export const SHINCHAN_MODEL_SCALE = 0.98;

export const CHARACTER_VISUALS: Record<CharacterId, { forwardRotationY: number }> = {
  cubone: { forwardRotationY: Math.PI },
  cat: { forwardRotationY: 0 },
  shinchan: { forwardRotationY: -Math.PI / 2 },
};
