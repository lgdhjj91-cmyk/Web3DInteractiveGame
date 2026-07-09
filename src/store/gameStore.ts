import { create } from "zustand";
import type { Vec3 } from "../types";
import type { CharacterId } from "../components/scene/characterSelection";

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
  setPlayerPosition: (position: Vec3) => void;
  setScene: (activeScene: SceneId, spawnPosition: Vec3) => void;
  setActiveCharacterId: (id: CharacterId) => void;
  setNearHotspotId: (id: string | null) => void;
  openModal: (id: string) => void;
  closeModal: () => void;
  setTouchInput: (input: InputVector) => void;
  setCameraYaw: (cameraYaw: number) => void;
  requestJump: () => void;
};

export const useGameStore = create<GameState>((set) => ({
  activeScene: "town",
  sceneSpawnPosition: [0, 0, 3.6],
  sceneChangeId: 0,
  playerPosition: [0, 0, 3.6],
  activeCharacterId: "cubone",
  nearHotspotId: null,
  activeModalId: null,
  touchInput: { x: 0, z: 0 },
  cameraYaw: 0,
  jumpRequestId: 0,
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
  openModal: (activeModalId) => set({ activeModalId }),
  closeModal: () => set({ activeModalId: null }),
  setTouchInput: (touchInput) => set({ touchInput }),
  setCameraYaw: (cameraYaw) => set({ cameraYaw }),
  requestJump: () => set((state) => ({ jumpRequestId: state.jumpRequestId + 1 })),
}));
