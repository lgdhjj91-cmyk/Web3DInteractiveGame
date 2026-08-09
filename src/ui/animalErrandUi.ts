import { animalErrandsByNpcId } from "../data/animalErrands.ts";
import { townServicesById } from "../data/townServices.ts";
import type { TownProgressState } from "../game/townProgressStore.ts";

export type AnimalErrandView = {
  status: "available" | "active" | "ready" | "claimed";
  title: string;
  message: string;
  destination: string;
  actionLabel: "Accept errand" | "Claim delivery reward" | null;
};

export function getAnimalErrandView(
  state: Pick<TownProgressState, "animalErrandsByNpcId">,
  npcId: string,
): AnimalErrandView | null {
  const errand = animalErrandsByNpcId[npcId];
  if (!errand) return null;
  const progress = state.animalErrandsByNpcId[npcId];
  const destination = townServicesById[errand.serviceId].name;

  if (!progress) {
    return { status: "available", title: errand.title, message: errand.request, destination, actionLabel: "Accept errand" };
  }
  if (progress.status === "active") {
    return { status: "active", title: errand.title, message: errand.activeHint, destination, actionLabel: null };
  }
  if (progress.status === "ready") {
    return { status: "ready", title: errand.title, message: errand.readyMessage, destination, actionLabel: "Claim delivery reward" };
  }
  return { status: "claimed", title: errand.title, message: errand.thanks, destination, actionLabel: null };
}

export function getAnimalErrandClaimReward(rewarded: boolean, npcId: string) {
  return rewarded
    ? {
        coins: 2,
        questEvent: { type: "COMPLETE_ANIMAL_ERRAND" as const, amount: 1, metadata: { id: npcId } },
      }
    : { coins: 0, questEvent: null };
}
