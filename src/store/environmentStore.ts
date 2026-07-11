import { create } from "zustand";
import { persist } from "zustand/middleware";

export type EnvironmentMode = "day" | "evening" | "night";

export const ENVIRONMENT_PALETTES = {
  day: { background: "#f4fff4", fog: "#f4fff4", ambient: 1.22, sky: "#fff8df", ground: "#b8f0d2", directional: 1.22 },
  evening: { background: "#e9a77d", fog: "#d78e75", ambient: 0.72, sky: "#ffcf9c", ground: "#7d766e", directional: 0.82 },
  night: { background: "#172641", fog: "#233755", ambient: 0.38, sky: "#7894bd", ground: "#293746", directional: 0.42 },
} as const;

export function normalizeEnvironmentMode(value: unknown): EnvironmentMode {
  return value === "evening" || value === "night" ? value : "day";
}

export function bulbIntensityForMode(mode: EnvironmentMode) {
  return mode === "night" ? 2.8 : mode === "evening" ? 2.2 : 0;
}

export const useEnvironmentStore = create<{ mode: EnvironmentMode; setMode: (mode: EnvironmentMode) => void }>()(
  persist((set) => ({ mode: "day", setMode: (mode) => set({ mode: normalizeEnvironmentMode(mode) }) }), { name: "pastel-plaza-environment:v1" })
);
