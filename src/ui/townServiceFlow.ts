import { animalErrands } from "../data/animalErrands.ts";
import { townServices, type TownServiceChallenge, type TownServiceDefinition } from "../data/townServices.ts";
import type { TownProgressState } from "../game/townProgressStore.ts";

export type TownServiceFlowStage = "greeting" | "briefing" | "challenge" | "retry" | "complete";

export type TownServiceFlowState = {
  stage: TownServiceFlowStage;
  replyId: string | null;
  feedback: string;
};

export function createTownServiceFlowState(): TownServiceFlowState {
  return { stage: "greeting", replyId: null, feedback: "" };
}

export function selectTownServiceReply(
  state: TownServiceFlowState,
  service: TownServiceDefinition,
  replyId: string,
): TownServiceFlowState {
  if (state.stage !== "greeting") return state;
  const selected = service.replies.find((reply) => reply.id === replyId);
  return selected ? { stage: "briefing", replyId, feedback: selected.response } : state;
}

export function startTownServiceChallenge(state: TownServiceFlowState): TownServiceFlowState {
  if (state.stage !== "briefing" && state.stage !== "retry") return state;
  return { ...state, stage: "challenge", feedback: "" };
}

export function answerTownServiceChallenge(
  state: TownServiceFlowState,
  challenge: TownServiceChallenge,
  choiceId: string,
): TownServiceFlowState {
  if (state.stage !== "challenge" || !challenge.choices.some((choice) => choice.id === choiceId)) return state;
  return choiceId === challenge.correctChoiceId
    ? { ...state, stage: "complete", feedback: challenge.successMessage }
    : { ...state, stage: "retry", feedback: challenge.retryMessage };
}

export function getTownPassportSummary(state: TownProgressState) {
  const completedServiceCount = townServices.filter((service) => (state.serviceProgressById[service.id]?.completionCount ?? 0) > 0).length;
  const claimedErrandCount = animalErrands.filter((errand) => state.animalErrandsByNpcId[errand.npcId]?.status === "claimed").length;
  return {
    totalStamps: state.totalStamps,
    completedServiceCount,
    totalServiceCount: townServices.length,
    claimedErrandCount,
    totalErrandCount: animalErrands.length,
  };
}
