import { create } from "zustand";
import { hotspots } from "../data/hotspots";
import { townPlayerSpawn } from "../data/townLayout";
import { recordQuestEvent } from "../game/questStore";
import type { Vec3 } from "../types";
import { DEFAULT_CHARACTER_ID, type CharacterId } from "../components/scene/characterSelection";
import { playSound } from "../audio/soundManager";
import type { SceneId } from "../game/sceneIds";
import { useStickerCollectionStore } from "../game/stickerCollectionStore";

export type { SceneId } from "../game/sceneIds";

type WorldPoint = {
  x: number;
  z: number;
};

type GameState = {
  activeScene: SceneId;
  sceneSpawnPosition: Vec3;
  sceneChangeId: number;
  sceneTransitionPhase: "idle" | "out" | "in";
  playerPosition: Vec3;
  activeCharacterId: CharacterId;
  nearHotspotId: string | null;
  activeModalId: string | null;
  moveTarget: WorldPoint | null;
  cameraYaw: number;
  jumpRequestId: number;
  sitRequestId: number;
  setPlayerPosition: (position: Vec3) => void;
  setScene: (activeScene: SceneId, spawnPosition: Vec3) => void;
  setActiveCharacterId: (id: CharacterId) => void;
  setNearHotspotId: (id: string | null) => void;
  openModal: (id: string) => void;
  closeModal: () => void;
  setMoveTarget: (target: WorldPoint | null) => void;
  setCameraYaw: (cameraYaw: number) => void;
  requestJump: () => void;
  requestSit: () => void;
};

export const useGameStore = create<GameState>((set) => ({
  activeScene: "town",
  sceneSpawnPosition: townPlayerSpawn,
  sceneChangeId: 0,
  sceneTransitionPhase: "idle",
  playerPosition: townPlayerSpawn,
  activeCharacterId: DEFAULT_CHARACTER_ID,
  nearHotspotId: null,
  activeModalId: null,
  moveTarget: null,
  cameraYaw: 0,
  jumpRequestId: 0,
  sitRequestId: 0,
  setPlayerPosition: (playerPosition) => set({ playerPosition }),
  setScene: (activeScene, sceneSpawnPosition) => {
    // Travel hands keyboard control back to the world, not the button that started it.
    if (typeof document !== "undefined" && document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    const applyScene = () => set((state) => {
      playSound(activeScene === "town" ? "exit" : "enter");
      if (activeScene === "campArea") recordQuestEvent("VISIT_LOCATION", 1, { id: "camp" });
      useStickerCollectionStore.getState().collectForEvent({ type: "VISIT_SCENE", id: activeScene });
      return {
        activeScene,
        sceneSpawnPosition,
        sceneChangeId: state.sceneChangeId + 1,
        playerPosition: sceneSpawnPosition,
        nearHotspotId: null,
        activeModalId: null,
        moveTarget: null,
        sceneTransitionPhase: typeof window === "undefined" ? "idle" : "in",
      };
    });
    if (typeof window === "undefined") {
      applyScene();
      return;
    }
    set({ sceneTransitionPhase: "out", activeModalId: null, moveTarget: null });
    window.setTimeout(() => {
      applyScene();
      window.setTimeout(() => set({ sceneTransitionPhase: "idle" }), 240);
    }, 180);
  },
  setActiveCharacterId: (activeCharacterId) => {
    useStickerCollectionStore.getState().collectForEvent({ type: "SELECT_CHARACTER", id: activeCharacterId });
    set({ activeCharacterId });
  },
  setNearHotspotId: (nearHotspotId) => set({ nearHotspotId }),
  openModal: (activeModalId) => {
    const hotspot = hotspots.find((item) => item.id === activeModalId);
    if (hotspot?.modal.variant === "gallery") {
      recordQuestEvent("OPEN_GALLERY", 1, { id: activeModalId });
    }

    useStickerCollectionStore.getState().collectForEvent({ type: "OPEN_HOTSPOT", id: activeModalId });

    playSound("modalOpen");
    set({ activeModalId, moveTarget: null });
  },
  closeModal: () => {
    playSound("modalClose");
    set({ activeModalId: null });
  },
  setMoveTarget: (moveTarget) => {
    if (moveTarget && typeof document !== "undefined" && document.activeElement instanceof HTMLElement) document.activeElement.blur();
    set({ moveTarget });
  },
  setCameraYaw: (cameraYaw) => set({ cameraYaw }),
  requestJump: () => set((state) => ({ jumpRequestId: state.jumpRequestId + 1 })),
  requestSit: () => set((state) => ({ sitRequestId: state.sitRequestId + 1 })),
}));
