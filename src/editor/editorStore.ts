import { create } from "zustand";
import { persist } from "zustand/middleware";
import { assetsById, type AssetId } from "../data/assets";
import { createCustomModelMetadata, type CustomModelAsset } from "../data/customModelAssets";
import { getDefaultBuildObject, type DefaultBuildObject } from "../data/defaultBuildLayout";
import { recordQuestEvent, useQuestStore } from "../game/questStore";
import type { Vec3 } from "../types";
import { createDefaultEditorObjects, mergeBakedDefaultObjects, mergeDefaultGameplayMetadata } from "./editorLayoutDefaults";
import {
  adjustHeight,
  adjustScale,
  getAssetTransformLimits,
  normalizeStoredItemCounts,
  getCopyBaseLabel,
  getNextDuplicateLabel,
  normalizeLegacyDuplicateLabels,
  storeSceneObject,
  takeStoredItem,
  removeRetiredBaseObjects,
  type StoredItemCounts,
} from "./editorOperations";

export type EditorMode = "walk" | "build";
export type TransformMode = "translate" | "rotate" | "scale";

export type SceneObject = DefaultBuildObject;

type EditorState = {
  mode: EditorMode;
  transformMode: TransformMode;
  objects: SceneObject[];
  storedItems: StoredItemCounts;
  selectedObjectId: string | null;
  setMode: (mode: EditorMode) => void;
  setTransformMode: (mode: TransformMode) => void;
  addObject: (assetId: AssetId, nearPosition?: Vec3) => boolean;
  addStoredObject: (assetId: AssetId, nearPosition?: Vec3) => boolean;
  addAdminObject: (assetId: AssetId, nearPosition?: Vec3) => boolean;
  addCustomObject: (asset: CustomModelAsset, nearPosition?: Vec3) => boolean;
  addAdminCustomObject: (asset: CustomModelAsset, nearPosition?: Vec3) => boolean;
  selectObject: (id: string | null) => void;
  updateObjectTransform: (id: string, transform: Partial<Pick<SceneObject, "position" | "rotation" | "scale" | "metadata">>) => void;
  resetObject: (id: string, fallback?: SceneObject) => void;
  deleteObject: (id: string) => void;
  deleteSelectedObject: () => void;
  storeSelectedObject: () => boolean;
  duplicateSelectedObject: (options?: { free?: boolean }) => boolean;
  rotateSelectedObject: (direction: -1 | 1) => void;
  scaleSelectedObject: (direction: -1 | 1) => void;
  adjustSelectedObjectHeight: (direction: -1 | 1) => void;
  adjustSelectedObjectOpacity: (direction: -1 | 1) => void;
  resetAllObjects: () => void;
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

function rotateY(rotation: Vec3, direction: -1 | 1): Vec3 {
  return [rotation[0], Math.round((rotation[1] + direction * (Math.PI / 12)) * 1000) / 1000, rotation[2]];
}

function createPlacedObject(assetId: AssetId, objects: SceneObject[], nearPosition?: Vec3): SceneObject {
  const asset = assetsById[assetId];
  return {
    id: createObjectId(),
    assetId,
    position: nextPlacement(objects, nearPosition),
    rotation: [0, 0, 0],
    scale: [...asset.defaultScale],
    label: asset.name,
    metadata: asset.metadata ?? {},
  };
}

function createCustomPlacedObject(asset: CustomModelAsset, objects: SceneObject[], nearPosition?: Vec3): SceneObject {
  return {
    ...createPlacedObject("custom-model", objects, nearPosition),
    label: asset.name,
    metadata: createCustomModelMetadata(asset),
  };
}

export const useEditorStore = create<EditorState>()(
  persist(
    (set, get) => ({
      mode: "walk",
      transformMode: "translate",
      objects: createDefaultEditorObjects(),
      storedItems: {},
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
        const object = createPlacedObject(assetId, objects, nearPosition);

        set({
          objects: [...objects, object],
          selectedObjectId: object.id,
          mode: "build",
        });
        recordQuestEvent("PLACE_ITEM", 1, { id: assetId, objectId: object.id });
        return true;
      },
      addStoredObject: (assetId, nearPosition) => {
        const state = get();
        const result = takeStoredItem(state.storedItems, assetId);
        if (!result.taken || !assetsById[assetId]) {
          return false;
        }

        const object = createPlacedObject(assetId, state.objects, nearPosition);
        set({
          objects: [...state.objects, object],
          storedItems: result.storedItems,
          selectedObjectId: object.id,
          mode: "build",
        });
        recordQuestEvent("PLACE_ITEM", 1, { id: assetId, objectId: object.id });
        return true;
      },
      addAdminObject: (assetId, nearPosition) => {
        if (!assetsById[assetId]) return false;
        const objects = get().objects;
        const object = createPlacedObject(assetId, objects, nearPosition);
        set({ objects: [...objects, object], selectedObjectId: object.id });
        return true;
      },
      addCustomObject: (asset, nearPosition) => {
        const objects = get().objects;
        const object = createCustomPlacedObject(asset, objects, nearPosition);
        set({ objects: [...objects, object], selectedObjectId: object.id, mode: "build" });
        recordQuestEvent("PLACE_ITEM", 1, { id: "custom-model", objectId: object.id });
        return true;
      },
      addAdminCustomObject: (asset, nearPosition) => {
        const objects = get().objects;
        const object = createCustomPlacedObject(asset, objects, nearPosition);
        set({ objects: [...objects, object], selectedObjectId: object.id });
        return true;
      },
      selectObject: (selectedObjectId) => set({ selectedObjectId }),
      updateObjectTransform: (id, transform) =>
        set((state) => ({
          objects: state.objects.map((object) => (object.id === id ? { ...object, ...transform } : object)),
        })),
      resetObject: (id, fallback) => {
        const reset = getDefaultBuildObject(id) ?? fallback;
        if (!reset) return;
        const restored: SceneObject = {
          ...reset,
          position: [...reset.position],
          rotation: [...reset.rotation],
          scale: [...reset.scale],
          metadata: { ...reset.metadata },
        };
        set((state) => ({ objects: state.objects.map((object) => object.id === id ? restored : object) }));
      },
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
      duplicateSelectedObject: (options) => {
        const selected = get().objects.find((object) => object.id === get().selectedObjectId);
        if (!selected) {
          return false;
        }

        const asset = assetsById[selected.assetId];
        if (!options?.free && !useQuestStore.getState().spendCoinsForBuild(asset?.buildCost ?? 1)) {
          return false;
        }

        const clone: SceneObject = {
          ...selected,
          id: createObjectId(),
          position: offsetForDuplicate(selected.position),
          label: getNextDuplicateLabel(selected, get().objects),
          metadata: { ...selected.metadata, copyBaseLabel: getCopyBaseLabel(selected) },
        };

        set((state) => ({
          objects: [...state.objects, clone],
          selectedObjectId: clone.id,
        }));
        if (!options?.free) recordQuestEvent("PLACE_ITEM", 1, { id: selected.assetId, objectId: clone.id });
        return true;
      },
      storeSelectedObject: () => {
        const selectedObjectId = get().selectedObjectId;
        if (!selectedObjectId) {
          return false;
        }

        if (get().objects.find((object) => object.id === selectedObjectId)?.assetId === "custom-model") {
          return false;
        }

        const result = storeSceneObject(get().objects, get().storedItems, selectedObjectId);
        if (!result.storedObject) {
          return false;
        }

        set({ objects: result.objects, storedItems: result.storedItems, selectedObjectId: null });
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
            object.id === selectedObjectId
              ? { ...object, scale: adjustScale(object.scale, direction, getAssetTransformLimits(object.assetId).minScale) }
              : object
          ),
        }));
      },
      adjustSelectedObjectHeight: (direction) => {
        const selectedObjectId = get().selectedObjectId;
        if (!selectedObjectId) {
          return;
        }

        set((state) => ({
          objects: state.objects.map((object) =>
            object.id === selectedObjectId
              ? { ...object, position: adjustHeight(object.position, direction, getAssetTransformLimits(object.assetId)) }
              : object
          ),
        }));
      },
      adjustSelectedObjectOpacity: (direction) => {
        const selectedObjectId = get().selectedObjectId;
        if (!selectedObjectId) return;
        set((state) => ({ objects: state.objects.map((object) => object.id === selectedObjectId ? {
          ...object,
          metadata: { ...object.metadata, opacity: Math.max(0.1, Math.min(1, Math.round(((typeof object.metadata.opacity === "number" ? object.metadata.opacity : 0.7) + direction * 0.1) * 10) / 10)) },
        } : object) }));
      },
      resetAllObjects: () => {
        set({
          objects: createDefaultEditorObjects(),
          selectedObjectId: null,
          storedItems: {},
        });
      },
    }),
    {
      name: STORAGE_KEY,
      version: 6,
      migrate: (persisted, version) => {
        if (!persisted || typeof persisted !== "object") return persisted as EditorState;
        const saved = persisted as Partial<EditorState>;
        let objects = Array.isArray(saved.objects) ? saved.objects : undefined;
        if (version < 2 && objects) objects = removeRetiredBaseObjects(objects);
        if (version < 3 && objects) objects = normalizeLegacyDuplicateLabels(objects);
        if (version < 4 && objects) objects = mergeBakedDefaultObjects(objects);
        if (version < 5 && objects) objects = mergeDefaultGameplayMetadata(objects);
        if (version < 6 && objects) objects = mergeBakedDefaultObjects(objects);
        return { ...saved, objects } as EditorState;
      },
      partialize: (state) => ({ objects: state.objects, storedItems: state.storedItems }),
      merge: (persisted, current) => {
        const saved = persisted as Partial<EditorState> | undefined;
        return {
          ...current,
          ...saved,
          objects: Array.isArray(saved?.objects) ? normalizeLegacyDuplicateLabels(saved.objects) : current.objects,
          storedItems: normalizeStoredItemCounts(saved?.storedItems),
        };
      },
    }
  )
);
