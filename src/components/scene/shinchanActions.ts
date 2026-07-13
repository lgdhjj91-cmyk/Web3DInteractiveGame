import type { CharacterId } from "./characterSelection.ts";

export const GREETING_DURATION_MS = 2500;

export type ShinchanActionState = {
  isGreeting: boolean;
  isSitting: boolean;
};

type ShinchanActionEvent =
  | { type: "greeting-timeout" }
  | { type: "toggle-sit"; characterId: CharacterId }
  | { type: "interrupt"; reason: "movement" | "jump" | "scene-change" | "character-change" | "blocked" };

export function createShinchanActionState(): ShinchanActionState {
  return { isGreeting: true, isSitting: false };
}

export function reduceShinchanAction(state: ShinchanActionState, event: ShinchanActionEvent): ShinchanActionState {
  if (event.type === "toggle-sit") {
    return event.characterId === "shinchan"
      ? { isGreeting: false, isSitting: !state.isSitting }
      : { isGreeting: false, isSitting: false };
  }

  return state.isGreeting || state.isSitting ? { isGreeting: false, isSitting: false } : state;
}
