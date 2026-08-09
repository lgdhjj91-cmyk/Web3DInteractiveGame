import { create } from "zustand";
import { animalErrands, animalErrandsByNpcId } from "../data/animalErrands.ts";
import {
  townAchievements,
  townServices,
  townServicesById,
  type TownAchievementId,
  type TownServiceId,
} from "../data/townServices.ts";
import { getTodayDateKey } from "./questStore.ts";

export const TOWN_PROGRESS_STORAGE_KEY = "pastel-plaza-town-progress:v1";

export type TownServiceProgress = {
  completionCount: number;
  lastCompletedDate: string;
};

export type AnimalErrandStatus = "active" | "ready" | "claimed";

export type AnimalErrandProgress = {
  status: AnimalErrandStatus;
  acceptedAtCompletionCount: number;
};

export type TownProgressState = {
  serviceProgressById: Partial<Record<TownServiceId, TownServiceProgress>>;
  totalStamps: number;
  animalErrandsByNpcId: Record<string, AnimalErrandProgress>;
  unlockedAchievementIds: TownAchievementId[];
  celebrationQueue: TownAchievementId[];
};

export type CompleteTownServiceResult = {
  state: TownProgressState;
  rewarded: boolean;
  newAchievementIds: TownAchievementId[];
};

export type AnimalErrandActionResult = {
  state: TownProgressState;
  accepted?: boolean;
  rewarded?: boolean;
  newAchievementIds: TownAchievementId[];
};

type TownProgressStore = TownProgressState & {
  completeService: (serviceId: TownServiceId, now?: Date) => CompleteTownServiceResult;
  acceptAnimalErrand: (npcId: string) => AnimalErrandActionResult;
  claimAnimalErrand: (npcId: string) => AnimalErrandActionResult;
  dismissAchievement: () => void;
};

type StorageLike = {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
};

export const useTownProgressStore = create<TownProgressStore>((set, get) => ({
  ...loadTownProgressState(),
  completeService: (serviceId, now = new Date()) => {
    const result = completeServiceForState(get(), serviceId, getTodayDateKey(now));
    saveTownProgressState(undefined, result.state);
    set(result.state);
    return result;
  },
  acceptAnimalErrand: (npcId) => {
    const result = acceptAnimalErrandForState(get(), npcId);
    saveTownProgressState(undefined, result.state);
    set(result.state);
    return result;
  },
  claimAnimalErrand: (npcId) => {
    const result = claimAnimalErrandForState(get(), npcId);
    saveTownProgressState(undefined, result.state);
    set(result.state);
    return result;
  },
  dismissAchievement: () => {
    const nextState = { ...get(), celebrationQueue: get().celebrationQueue.slice(1) };
    saveTownProgressState(undefined, nextState);
    set({ celebrationQueue: nextState.celebrationQueue });
  },
}));

export function createDefaultTownProgressState(): TownProgressState {
  return {
    serviceProgressById: {},
    totalStamps: 0,
    animalErrandsByNpcId: {},
    unlockedAchievementIds: [],
    celebrationQueue: [],
  };
}

export function completeServiceForState(state: TownProgressState, serviceId: string, dateKey: string): CompleteTownServiceResult {
  if (!(serviceId in townServicesById)) {
    return { state, rewarded: false, newAchievementIds: [] };
  }

  const typedServiceId = serviceId as TownServiceId;
  const current = state.serviceProgressById[typedServiceId] ?? { completionCount: 0, lastCompletedDate: "" };
  const rewarded = current.lastCompletedDate !== dateKey;
  const nextProgress = {
    completionCount: current.completionCount + 1,
    lastCompletedDate: rewarded ? dateKey : current.lastCompletedDate,
  };
  const animalErrandsByNpcId = { ...state.animalErrandsByNpcId };

  for (const errand of animalErrands) {
    if (errand.serviceId !== typedServiceId) continue;
    const progress = animalErrandsByNpcId[errand.npcId];
    if (progress?.status === "active" && nextProgress.completionCount > progress.acceptedAtCompletionCount) {
      animalErrandsByNpcId[errand.npcId] = { ...progress, status: "ready" };
    }
  }

  const nextState: TownProgressState = {
    ...state,
    serviceProgressById: { ...state.serviceProgressById, [typedServiceId]: nextProgress },
    totalStamps: state.totalStamps + (rewarded ? 1 : 0),
    animalErrandsByNpcId,
  };
  const withAchievements = addNewAchievements(nextState);
  return { state: withAchievements.state, rewarded, newAchievementIds: withAchievements.newAchievementIds };
}

export function acceptAnimalErrandForState(state: TownProgressState, npcId: string): AnimalErrandActionResult {
  const errand = animalErrandsByNpcId[npcId];
  if (!errand || state.animalErrandsByNpcId[npcId]) {
    return { state, accepted: false, newAchievementIds: [] };
  }

  const acceptedAtCompletionCount = state.serviceProgressById[errand.serviceId]?.completionCount ?? 0;
  return {
    state: {
      ...state,
      animalErrandsByNpcId: {
        ...state.animalErrandsByNpcId,
        [npcId]: { status: "active", acceptedAtCompletionCount },
      },
    },
    accepted: true,
    newAchievementIds: [],
  };
}

export function claimAnimalErrandForState(state: TownProgressState, npcId: string): AnimalErrandActionResult {
  const current = state.animalErrandsByNpcId[npcId];
  if (!animalErrandsByNpcId[npcId] || current?.status !== "ready") {
    return { state, rewarded: false, newAchievementIds: [] };
  }

  const nextState: TownProgressState = {
    ...state,
    animalErrandsByNpcId: {
      ...state.animalErrandsByNpcId,
      [npcId]: { ...current, status: "claimed" },
    },
  };
  const withAchievements = addNewAchievements(nextState);
  return { state: withAchievements.state, rewarded: true, newAchievementIds: withAchievements.newAchievementIds };
}

export function normalizeTownProgressState(value: unknown): TownProgressState {
  const defaults = createDefaultTownProgressState();
  if (!value || typeof value !== "object") return defaults;
  const candidate = value as Partial<TownProgressState>;
  const serviceProgressById: TownProgressState["serviceProgressById"] = {};

  if (candidate.serviceProgressById && typeof candidate.serviceProgressById === "object") {
    for (const [serviceId, progress] of Object.entries(candidate.serviceProgressById)) {
      if (!(serviceId in townServicesById) || !progress || typeof progress !== "object") continue;
      const item = progress as Partial<TownServiceProgress>;
      serviceProgressById[serviceId as TownServiceId] = {
        completionCount: finiteNonNegativeInteger(item.completionCount),
        lastCompletedDate: typeof item.lastCompletedDate === "string" ? item.lastCompletedDate : "",
      };
    }
  }

  const animalErrandsByNpcId: Record<string, AnimalErrandProgress> = {};
  if (candidate.animalErrandsByNpcId && typeof candidate.animalErrandsByNpcId === "object") {
    for (const [npcId, progress] of Object.entries(candidate.animalErrandsByNpcId)) {
      if (!animalErrandsByNpcIdLookup(npcId) || !progress || typeof progress !== "object") continue;
      const item = progress as Partial<AnimalErrandProgress>;
      if (item.status !== "active" && item.status !== "ready" && item.status !== "claimed") continue;
      animalErrandsByNpcId[npcId] = {
        status: item.status,
        acceptedAtCompletionCount: finiteNonNegativeInteger(item.acceptedAtCompletionCount),
      };
    }
  }

  const knownAchievements = new Set(townAchievements.map((achievement) => achievement.id));
  const unlockedAchievementIds = Array.isArray(candidate.unlockedAchievementIds)
    ? [...new Set(candidate.unlockedAchievementIds.filter((id): id is TownAchievementId => typeof id === "string" && knownAchievements.has(id as TownAchievementId)))]
    : [];

  return {
    serviceProgressById,
    totalStamps: finiteNonNegativeInteger(candidate.totalStamps),
    animalErrandsByNpcId,
    unlockedAchievementIds,
    celebrationQueue: [],
  };
}

export function loadTownProgressState(storage: StorageLike | undefined = getBrowserStorage()): TownProgressState {
  if (!storage) return createDefaultTownProgressState();
  try {
    return normalizeTownProgressState(JSON.parse(storage.getItem(TOWN_PROGRESS_STORAGE_KEY) ?? "null"));
  } catch {
    return createDefaultTownProgressState();
  }
}

export function saveTownProgressState(storage: Pick<StorageLike, "setItem"> | undefined = getBrowserStorage(), state: TownProgressState) {
  if (!storage) return;
  try {
    storage.setItem(TOWN_PROGRESS_STORAGE_KEY, JSON.stringify(normalizeTownProgressState(state)));
  } catch {
    // Saving can fail in private browsing or when storage is full; session state still works.
  }
}

function addNewAchievements(state: TownProgressState) {
  const earned = getEarnedAchievementIds(state);
  const newAchievementIds = earned.filter((id) => !state.unlockedAchievementIds.includes(id));
  if (newAchievementIds.length === 0) return { state, newAchievementIds };
  return {
    state: {
      ...state,
      unlockedAchievementIds: [...state.unlockedAchievementIds, ...newAchievementIds],
      celebrationQueue: [...state.celebrationQueue, ...newAchievementIds],
    },
    newAchievementIds,
  };
}

function getEarnedAchievementIds(state: TownProgressState): TownAchievementId[] {
  const completed = new Set(
    townServices
      .filter((service) => (state.serviceProgressById[service.id]?.completionCount ?? 0) > 0)
      .map((service) => service.id),
  );
  const anyKiosk = ["news-kiosk", "snack-kiosk", "postcard-kiosk"].some((serviceId) => completed.has(serviceId as TownServiceId));
  const claimedErrands = animalErrands.filter((errand) => state.animalErrandsByNpcId[errand.npcId]?.status === "claimed").length;

  return townAchievements.flatMap((achievement) => {
    if (achievement.id === "first-shift" && completed.size >= 1) return [achievement.id];
    if (achievement.id === "main-street-helper" && completed.has("coffee") && completed.has("garden") && completed.has("clinic") && anyKiosk) return [achievement.id];
    if (achievement.id === "all-aboard" && completed.has("train")) return [achievement.id];
    if (achievement.id === "local-legend" && completed.size === townServices.length) return [achievement.id];
    if (achievement.id === "delivery-club" && claimedErrands === animalErrands.length) return [achievement.id];
    return [];
  });
}

function finiteNonNegativeInteger(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
}

function animalErrandsByNpcIdLookup(npcId: string) {
  return animalErrandsByNpcId[npcId];
}

function getBrowserStorage(): StorageLike | undefined {
  return typeof window === "undefined" ? undefined : window.localStorage;
}
