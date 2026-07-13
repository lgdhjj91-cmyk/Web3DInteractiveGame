import { create } from "zustand";
import { hotspots } from "../data/hotspots";
import { townPlayerSpawn } from "../data/townLayout";
import { recordQuestEvent } from "../game/questStore";
import type { Vec3 } from "../types";
import { DEFAULT_CHARACTER_ID, type CharacterId } from "../components/scene/characterSelection";

export type SceneId = "town" | "room";

type InputVector = {
  x: number;
  z: number;
};

type GameState = {
  activeScene: SceneId;
  sceneSpawnPosition: Vec3;
  sceneChangeId: number;
  playerPosition: Vec3;
  activeCharacterId: CharacterId;
  nearHotspotId: string | null;
  activeModalId: string | null;
  touchInput: InputVector;
  cameraYaw: number;
  jumpRequestId: number;
  sitRequestId: number;
  setPlayerPosition: (position: Vec3) => void;
  setScene: (activeScene: SceneId, spawnPosition: Vec3) => void;
  setActiveCharacterId: (id: CharacterId) => void;
  setNearHotspotId: (id: string | null) => void;
  openModal: (id: string) => void;
  closeModal: () => void;
  setTouchInput: (input: InputVector) => void;
  setCameraYaw: (cameraYaw: number) => void;
  requestJump: () => void;
  requestSit: () => void;
};

export const useGameStore = create<GameState>((set) => ({
  activeScene: "town",
  sceneSpawnPosition: townPlayerSpawn,
  sceneChangeId: 0,
  playerPosition: townPlayerSpawn,
  activeCharacterId: DEFAULT_CHARACTER_ID,
  nearHotspotId: null,
  activeModalId: null,
  touchInput: { x: 0, z: 0 },
  cameraYaw: 0,
  jumpRequestId: 0,
  sitRequestId: 0,
  setPlayerPosition: (playerPosition) => set({ playerPosition }),
  setScene: (activeScene, sceneSpawnPosition) =>
    set((state) => ({
      activeScene,
      sceneSpawnPosition,
      sceneChangeId: state.sceneChangeId + 1,
      playerPosition: sceneSpawnPosition,
      nearHotspotId: null,
      activeModalId: null,
      touchInput: { x: 0, z: 0 },
    })),
  setActiveCharacterId: (activeCharacterId) => set({ activeCharacterId }),
  setNearHotspotId: (nearHotspotId) => set({ nearHotspotId }),
  openModal: (activeModalId) => {
    const hotspot = hotspots.find((item) => item.id === activeModalId);
    if (hotspot?.modal.variant === "animal") {
      recordQuestEvent("TALK_TO_ANIMAL", 1, { id: activeModalId });
    } else if (hotspot?.modal.variant === "gallery") {
      recordQuestEvent("OPEN_GALLERY", 1, { id: activeModalId });
    }

    set({ activeModalId });
  },
  closeModal: () => set({ activeModalId: null }),
  setTouchInput: (touchInput) => set({ touchInput }),
  setCameraYaw: (cameraYaw) => set({ cameraYaw }),
  requestJump: () => set((state) => ({ jumpRequestId: state.jumpRequestId + 1 })),
  requestSit: () => set((state) => ({ sitRequestId: state.sitRequestId + 1 })),
}));
