import { create } from "zustand";
import type { PhotoFrame } from "../utils/captureScreenshot.ts";

export type PhotoModeState = { isActive: boolean; frame: PhotoFrame; zoom: number; cameraResetId: number };
type PhotoModeStore = PhotoModeState & {
  enter: () => void; exit: () => void; setFrame: (frame: PhotoFrame) => void; setZoom: (zoom: number) => void; resetCamera: () => void;
};

export function createDefaultPhotoModeState(): PhotoModeState { return { isActive: false, frame: "none", zoom: 1, cameraResetId: 0 }; }
export function createPhotoModeStoreState(partial: Partial<PhotoModeState> = {}): PhotoModeState { return { ...createDefaultPhotoModeState(), ...partial }; }

export const usePhotoModeStore = create<PhotoModeStore>((set) => ({
  ...createDefaultPhotoModeState(),
  enter: () => set({ isActive: true }),
  exit: () => set({ isActive: false }),
  setFrame: (frame) => set({ frame }),
  setZoom: (zoom) => set({ zoom: Math.max(0.65, Math.min(1.65, zoom)) }),
  resetCamera: () => set((state) => ({ zoom: 1, cameraResetId: state.cameraResetId + 1 })),
}));
