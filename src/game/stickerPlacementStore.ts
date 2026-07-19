import { create } from "zustand";
import { stickerDefinitionsById } from "../data/stickerDefinitions.ts";
import type { SceneId } from "./sceneIds.ts";
import { recordQuestEvent } from "./questStore.ts";
import { useStickerCollectionStore } from "./stickerCollectionStore.ts";

export const STICKER_PLACEMENT_STORAGE_KEY = "pastel-plaza-sticker-placements:v1";
const SCENE_IDS = new Set<SceneId>(["town", "room", "tentRoom", "campArea"]);
const MIN_SCALE = 0.35;
const MAX_SCALE = 2.5;

export type StickerPlacement = {
  id: string;
  stickerId: string;
  sceneId: SceneId;
  position: [number, number, number];
  quaternion: [number, number, number, number];
  rotation: number;
  scale: number;
};

export type StickerPlacementState = {
  placements: StickerPlacement[];
  activeStickerId: string | null;
  movingPlacementId: string | null;
  selectedPlacementId: string | null;
};

type PlacementTransform = Pick<StickerPlacement, "sceneId" | "position" | "quaternion">;
type StickerPlacementStore = StickerPlacementState & {
  beginPlacement: (stickerId: string) => boolean;
  cancelPlacement: () => void;
  placeSticker: (transform: PlacementTransform) => boolean;
  selectPlacement: (placementId: string | null) => void;
  removePlacement: (placementId: string) => void;
  rotatePlacement: (placementId: string, delta: number) => void;
  scalePlacement: (placementId: string, multiplier: number) => void;
  movePlacement: (placementId: string) => void;
};

type StorageLike = Pick<Storage, "getItem" | "setItem">;

export const useStickerPlacementStore = create<StickerPlacementStore>((set, get) => ({
  ...loadStickerPlacementState(),
  beginPlacement: (stickerId) => {
    const collectedStickerIds = useStickerCollectionStore.getState().collectedStickerIds;
    if (!isStickerAvailableForPlacement(get(), stickerId, collectedStickerIds)) return false;
    set({ activeStickerId: stickerId, movingPlacementId: null, selectedPlacementId: null });
    return true;
  },
  cancelPlacement: () => set({ activeStickerId: null, movingPlacementId: null }),
  placeSticker: (transform) => {
    const current = get();
    if (current.movingPlacementId) {
      const nextState = updateStickerPlacementForState(current, current.movingPlacementId, transform);
      persistAndSet(nextState, set, { activeStickerId: null, movingPlacementId: null, selectedPlacementId: current.movingPlacementId });
      return true;
    }

    const stickerId = current.activeStickerId;
    if (!stickerId || !isStickerAvailableForPlacement(current, stickerId, useStickerCollectionStore.getState().collectedStickerIds)) return false;
    const result = placeStickerForState(current, {
      id: createPlacementId(),
      stickerId,
      ...transform,
      rotation: 0,
      scale: 1,
    });
    if (!result.placed) return false;
    persistAndSet(result.state, set, { activeStickerId: null, selectedPlacementId: result.state.placements.at(-1)?.id ?? null });
    recordQuestEvent("PLACE_STICKER", 1, { stickerId });
    return true;
  },
  selectPlacement: (selectedPlacementId) => set({ selectedPlacementId, activeStickerId: null, movingPlacementId: null }),
  removePlacement: (placementId) => persistAndSet(removeStickerForState(get(), placementId), set, { selectedPlacementId: null }),
  rotatePlacement: (placementId, delta) => persistAndSet(
    updateStickerPlacementForState(get(), placementId, { rotation: (get().placements.find((item) => item.id === placementId)?.rotation ?? 0) + delta }),
    set,
  ),
  scalePlacement: (placementId, multiplier) => persistAndSet(
    updateStickerPlacementForState(get(), placementId, { scale: (get().placements.find((item) => item.id === placementId)?.scale ?? 1) * multiplier }),
    set,
  ),
  movePlacement: (placementId) => {
    if (!get().placements.some((item) => item.id === placementId)) return;
    set({ movingPlacementId: placementId, activeStickerId: null, selectedPlacementId: null });
  },
}));

export function createDefaultStickerPlacementState(): StickerPlacementState {
  return { placements: [], activeStickerId: null, movingPlacementId: null, selectedPlacementId: null };
}

export function isStickerAvailableForPlacement(state: StickerPlacementState, stickerId: string, collectedStickerIds: string[]) {
  return Boolean(stickerDefinitionsById[stickerId])
    && collectedStickerIds.includes(stickerId)
    && !state.placements.some((placement) => placement.stickerId === stickerId);
}

export function placeStickerForState(
  state: StickerPlacementState,
  placement: StickerPlacement,
): { state: StickerPlacementState; placed: boolean } {
  const normalized = normalizePlacement(placement);
  if (!normalized || state.placements.some((item) => item.stickerId === normalized.stickerId || item.id === normalized.id)) {
    return { state, placed: false };
  }
  return { state: { ...state, placements: [...state.placements, normalized] }, placed: true };
}

export function removeStickerForState(state: StickerPlacementState, placementId: string): StickerPlacementState {
  return { ...state, placements: state.placements.filter((placement) => placement.id !== placementId) };
}

export function updateStickerPlacementForState(
  state: StickerPlacementState,
  placementId: string,
  patch: Partial<Pick<StickerPlacement, "sceneId" | "position" | "quaternion" | "rotation" | "scale">>,
): StickerPlacementState {
  return {
    ...state,
    placements: state.placements.map((placement) => {
      if (placement.id !== placementId) return placement;
      return normalizePlacement({ ...placement, ...patch }) ?? placement;
    }),
  };
}

export function loadStickerPlacementState(storage: StorageLike | undefined = getStorage()): StickerPlacementState {
  if (!storage) return createDefaultStickerPlacementState();
  try {
    const parsed = JSON.parse(storage.getItem(STICKER_PLACEMENT_STORAGE_KEY) ?? "null") as { placements?: unknown } | null;
    const placements: StickerPlacement[] = [];
    const usedStickerIds = new Set<string>();
    const usedPlacementIds = new Set<string>();
    if (Array.isArray(parsed?.placements)) {
      for (const candidate of parsed.placements) {
        const placement = normalizePlacement(candidate);
        if (!placement || usedStickerIds.has(placement.stickerId) || usedPlacementIds.has(placement.id)) continue;
        placements.push(placement);
        usedStickerIds.add(placement.stickerId);
        usedPlacementIds.add(placement.id);
      }
    }
    return { ...createDefaultStickerPlacementState(), placements };
  } catch {
    return createDefaultStickerPlacementState();
  }
}

export function saveStickerPlacementState(storage: Pick<Storage, "setItem"> | undefined = getStorage(), state: StickerPlacementState) {
  try { storage?.setItem(STICKER_PLACEMENT_STORAGE_KEY, JSON.stringify({ placements: state.placements })); } catch { /* Session state still works. */ }
}

function persistAndSet(
  state: StickerPlacementState,
  set: (patch: Partial<StickerPlacementState>) => void,
  runtimePatch: Partial<StickerPlacementState> = {},
) {
  const nextState = { ...state, ...runtimePatch };
  saveStickerPlacementState(undefined, nextState);
  set(nextState);
}

function normalizePlacement(value: unknown): StickerPlacement | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Partial<StickerPlacement>;
  if (typeof candidate.id !== "string" || !candidate.id || typeof candidate.stickerId !== "string" || !stickerDefinitionsById[candidate.stickerId]) return null;
  if (typeof candidate.sceneId !== "string" || !SCENE_IDS.has(candidate.sceneId as SceneId)) return null;
  if (!isFiniteTuple(candidate.position, 3) || !isFiniteTuple(candidate.quaternion, 4)) return null;
  if (typeof candidate.rotation !== "number" || !Number.isFinite(candidate.rotation)) return null;
  if (typeof candidate.scale !== "number" || !Number.isFinite(candidate.scale)) return null;
  return {
    id: candidate.id,
    stickerId: candidate.stickerId,
    sceneId: candidate.sceneId as SceneId,
    position: [...candidate.position] as StickerPlacement["position"],
    quaternion: [...candidate.quaternion] as StickerPlacement["quaternion"],
    rotation: candidate.rotation,
    scale: Math.max(MIN_SCALE, Math.min(MAX_SCALE, candidate.scale)),
  };
}

function isFiniteTuple(value: unknown, length: number): value is number[] {
  return Array.isArray(value) && value.length === length && value.every((item) => typeof item === "number" && Number.isFinite(item));
}

function createPlacementId() {
  return globalThis.crypto?.randomUUID?.() ?? `sticker-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function getStorage() { return typeof window === "undefined" ? undefined : window.localStorage; }
