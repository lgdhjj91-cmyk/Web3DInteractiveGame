import { create } from "zustand";
import { persist } from "zustand/middleware";
import { assetsById, type AssetId } from "../data/assets";
import type { DefaultBuildObject } from "../data/defaultBuildLayout";
import { recordQuestEvent, useQuestStore } from "../game/questStore";
import type { Vec3 } from "../types";
import { createDefaultEditorObjects, resetEditorObjects } from "./editorLayoutDefaults";

export type EditorMode = "walk" | "build";
export type TransformMode = "translate" | "rotate" | "scale";

export type SceneObject = DefaultBuildObject;

type EditorState = {
  mode: EditorMode;
  transformMode: TransformMode;
  objects: SceneObject[];
  selectedObjectId: string | null;
  setMode: (mode: EditorMode) => void;
  setTransformMode: (mode: TransformMode) => void;
  addObject: (assetId: AssetId, nearPosition?: Vec3) => boolean;
  selectObject: (id: string | null) => void;
  updateObjectTransform: (id: string, transform: Partial<Pick<SceneObject, "position" | "rotation" | "scale">>) => void;
  deleteObject: (id: string) => void;
  deleteSelectedObject: () => void;
  duplicateSelectedObject: () => boolean;
  rotateSelectedObject: (direction: -1 | 1) => void;
  scaleSelectedObject: (direction: -1 | 1) => void;
  resetLayout: () => void;
};

const STORAGE_KEY = "pastel-plaza-build-layout";

function createObjectId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `scene-object-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function nextPlacement(objects: SceneObject[], nearPosition: Vec3 = [0, 0, 2.2]): Vec3 {
  const lane = objects.length % 5;
  const row = Math.floor(objects.length / 5) % 3;
  return [nearPosition[0] - 1.8 + lane * 0.9, 0, nearPosition[2] - 2.4 - row * 0.9];
}

function offsetForDuplicate(position: Vec3): Vec3 {
  return [position[0] + 0.85, position[1], position[2] - 0.85];
}

function scaleVector(scale: Vec3, direction: -1 | 1): Vec3 {
  const multiplier = direction > 0 ? 1.12 : 1 / 1.12;
  return scale.map((value) => Math.max(0.18, Math.min(5, Math.round(value * multiplier * 1000) / 1000))) as Vec3;
}

function rotateY(rotation: Vec3, direction: -1 | 1): Vec3 {
  return [rotation[0], Math.round((rotation[1] + direction * (Math.PI / 12)) * 1000) / 1000, rotation[2]];
}

export const useEditorStore = create<EditorState>()(
  persist(
    (set, get) => ({
      mode: "walk",
      transformMode: "translate",
      objects: createDefaultEditorObjects(),
      selectedObjectId: null,
      setMode: (mode) =>
        set({
          mode,
          selectedObjectId: mode === "walk" ? null : get().selectedObjectId,
        }),
      setTransformMode: (transformMode) => set({ transformMode }),
      addObject: (assetId, nearPosition) => {
        const asset = assetsById[assetId];
        if (!asset) {
          return false;
        }

        if (!useQuestStore.getState().spendCoinsForBuild(asset.buildCost ?? 1)) {
          return false;
        }

        const objects = get().objects;
        const object: SceneObject = {
          id: createObjectId(),
          assetId,
          position: nextPlacement(objects, nearPosition),
          rotation: [0, 0, 0],
          scale: [...asset.defaultScale],
          label: asset.name,
          metadata: asset.metadata ?? {},
        };

        set({
          objects: [...objects, object],
          selectedObjectId: object.id,
          mode: "build",
        });
        recordQuestEvent("PLACE_ITEM", 1, { id: assetId, objectId: object.id });
        return true;
      },
      selectObject: (selectedObjectId) => set({ selectedObjectId }),
      updateObjectTransform: (id, transform) =>
        set((state) => ({
          objects: state.objects.map((object) => (object.id === id ? { ...object, ...transform } : object)),
        })),
      deleteObject: (id) =>
        set((state) => ({
          objects: state.objects.filter((object) => object.id !== id),
          selectedObjectId: state.selectedObjectId === id ? null : state.selectedObjectId,
        })),
      deleteSelectedObject: () => {
        const selectedObjectId = get().selectedObjectId;
        if (selectedObjectId) {
          get().deleteObject(selectedObjectId);
        }
      },
      duplicateSelectedObject: () => {
        const selected = get().objects.find((object) => object.id === get().selectedObjectId);
        if (!selected) {
          return false;
        }

        const asset = assetsById[selected.assetId];
        if (!useQuestStore.getState().spendCoinsForBuild(asset?.buildCost ?? 1)) {
          return false;
        }

        const clone: SceneObject = {
          ...selected,
          id: createObjectId(),
          position: offsetForDuplicate(selected.position),
          label: `${selected.label} Copy`,
          metadata: { ...selected.metadata },
        };

        set((state) => ({
          objects: [...state.objects, clone],
          selectedObjectId: clone.id,
        }));
        recordQuestEvent("PLACE_ITEM", 1, { id: selected.assetId, objectId: clone.id });
        return true;
      },
      rotateSelectedObject: (direction) => {
        const selectedObjectId = get().selectedObjectId;
        if (!selectedObjectId) {
          return;
        }

        set((state) => ({
          objects: state.objects.map((object) =>
            object.id === selectedObjectId ? { ...object, rotation: rotateY(object.rotation, direction) } : object
          ),
        }));
      },
      scaleSelectedObject: (direction) => {
        const selectedObjectId = get().selectedObjectId;
        if (!selectedObjectId) {
          return;
        }

        set((state) => ({
          objects: state.objects.map((object) =>
            object.id === selectedObjectId ? { ...object, scale: scaleVector(object.scale, direction) } : object
          ),
        }));
      },
      resetLayout: () => set(resetEditorObjects()),
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({ objects: state.objects }),
    }
  )
);
