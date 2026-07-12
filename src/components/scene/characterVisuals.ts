import type { CharacterId } from "./characterSelection";

// The authored rig uses a much larger unit scale than the other selectable characters.
export const SHINCHAN_MODEL_SCALE = 0.0016;

export const CHARACTER_VISUALS: Record<CharacterId, { forwardRotationY: number }> = {
  cubone: { forwardRotationY: Math.PI },
  cat: { forwardRotationY: 0 },
  shinchan: { forwardRotationY: Math.PI },
};
