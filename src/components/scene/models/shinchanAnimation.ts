import { LoopOnce, LoopRepeat } from "three";
import type { CharacterAnimationState } from "../characterAnimation";

export function getShinchanPlaybackConfig(animationState: CharacterAnimationState) {
  return animationState === "jump"
    ? { loop: LoopOnce, repetitions: 1, clampWhenFinished: true }
    : { loop: LoopRepeat, repetitions: Infinity, clampWhenFinished: false };
}
