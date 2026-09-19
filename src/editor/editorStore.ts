import { useTownProgressStore } from '../game/townProgressStore';
import { isWelcomePurchase } from '../game/welcomeProject';
import { townLayoutItems } from "../data/townLayout";
import { isDefaultBuildObjectId } from "../data/defaultBuildLayout";
import { useAdminLayoutStore } from "../store/adminLayoutStore";
import { getRuntimePlayerPosition } from "../game/runtimePlayerPosition";
import { useGameStore } from "../store/gameStore";
import { canPlaceInScene, constrainBuildPosition } from "./buildScenes";
import { getShopPrice } from "./shopCatalog.ts";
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
  unlockedPositionIds: string[];
  togglePositionLock: (id: string) => void;
  buildPanel: "shop" | "inventory";
  setBuildPanel: (panel: "shop" | "inventory") => void;
  transformMode: TransformMode;
  objects: SceneObject[];
  storedItems: StoredItemCounts;
  storedCustomItems: SceneObject[];
  pendingPurchase: { id: string; cost: number } | null;
  cancelPreview: () => void;
  confirmPlacement: () => boolean;
  addStoredCustomObject: (id: string, nearPosition?: Vec3) => boolean;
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

function nextPlacement(nearPosition: readonly number[] = getRuntimePlayerPosition()): Vec3 {
  const { cameraYaw, activeScene } = useGameStore.getState();
  // Place beside the avatar toward the camera, independent of the number of owned objects.
  return constrainBuildPosition(activeScene, [
    nearPosition[0] + Math.sin(cameraYaw) * 1.2 + Math.cos(cameraYaw) * 0.6,
    0,
    nearPosition[2] + Math.cos(cameraYaw) * 1.2 - Math.sin(cameraYaw) * 0.6,
  ]);
}

function offsetForDuplicate(position: Vec3): Vec3 {
  return [position[0] + 0.85, position[1], position[2] - 0.85];
}

function rotateY(rotation: Vec3, direction: -1 | 1): Vec3 {
  return [rotation[0], Math.round((rotation[1] + direction * (Math.PI / 12)) * 1000) / 1000, rotation[2]];
}

function createPlacedObject(assetId: AssetId, nearPosition?: Vec3): SceneObject {
  const asset = assetsById[assetId];
  return {
    id: createObjectId(),
    assetId,
    scene: useGameStore.getState().activeScene,
    position: nextPlacement(nearPosition),
    rotation: [0, 0, 0],
    scale: [...asset.defaultScale],
    label: asset.name,
    metadata: asset.metadata ?? {},
  };
}

export function createCustomPlacedObject(asset: CustomModelAsset, nearPosition?: Vec3): SceneObject {
  return {
    ...createPlacedObject("custom-model", nearPosition),
    label: asset.name,
    metadata: createCustomModelMetadata(asset),
  };
}

export const useEditorStore = create<EditorState>()(
  persist(
    (set, get): EditorState => ({
      mode: "walk",
      unlockedPositionIds: [],
      togglePositionLock: (id) => set(state => ({ unlockedPositionIds: state.unlockedPositionIds.includes(id) ? state.unlockedPositionIds.filter(value => value !== id) : [...state.unlockedPositionIds, id] })),
      buildPanel: "shop",
      setBuildPanel: (buildPanel) => {
        get().cancelPreview();
        set({ buildPanel, mode: "build", selectedObjectId: null });
      },
      transformMode: "translate",
      objects: createDefaultEditorObjects(),
      storedItems: {},
      storedCustomItems: [],
      pendingPurchase: null,
      selectedObjectId: null,
      cancelPreview: () => {
        const pending = get().pendingPurchase;
        if (!pending) return;
        set(state => ({ objects: state.objects.filter(object => object.id !== pending.id), pendingPurchase: null, selectedObjectId: state.selectedObjectId === pending.id ? null : state.selectedObjectId }));
      },
      confirmPlacement: () => {
        const pending = get().pendingPurchase;
        if (!pending) { set({ selectedObjectId: null }); return true; }
        const object = get().objects.find(object => object.id === pending.id);
        if (!object || !useQuestStore.getState().spendCoinsForBuild(pending.cost)) return false;
        set(state => ({ pendingPurchase: null, selectedObjectId: null, objects: state.objects.map(item => item.id === object.id && pending.cost > 0 && useTownProgressStore.getState().welcome.stage === 'planning' && isWelcomePurchase(item) ? { ...item, metadata: { ...item.metadata, welcomeReceipt: item.id, welcomeCost: pending.cost } } : item) }));
        recordQuestEvent("PLACE_ITEM", 1, { id: object.assetId, objectId: object.id });
        return true;
      },
      setMode: (mode) => {
        if (mode === "walk") get().cancelPreview();
        set({ mode, selectedObjectId: mode === "walk" ? null : get().selectedObjectId, unlockedPositionIds: mode === "walk" ? [] : get().unlockedPositionIds });
      },
      setTransformMode: (transformMode) => set({ transformMode }),
      addObject: (assetId, nearPosition) => {
        const asset = assetsById[assetId];
        if (!asset || !canPlaceInScene(useGameStore.getState().activeScene, assetId, asset.name)) {
          return false;
        }

        get().cancelPreview();

        const objects = get().objects;
        const object = createPlacedObject(assetId, nearPosition);

        set({
          objects: [...objects, object],
          selectedObjectId: object.id,
          mode: "build",
          pendingPurchase: { id: object.id, cost: getShopPrice(assetId, asset.name) },
        });
        return true;
      },
      addStoredObject: (assetId, nearPosition) => {
        if (!canPlaceInScene(useGameStore.getState().activeScene, assetId, assetsById[assetId]?.name ?? "")) return false;
        get().cancelPreview();
        const state = get();
        const result = takeStoredItem(state.storedItems, assetId);
        if (!result.taken || !assetsById[assetId]) {
          return false;
        }

        const object = createPlacedObject(assetId, nearPosition);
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
        get().cancelPreview();
        if (!assetsById[assetId]) return false;
        const objects = get().objects;
        const object = createPlacedObject(assetId, nearPosition);
        set({ objects: [...objects, object], selectedObjectId: object.id });
        return true;
      },
      addCustomObject: (asset, nearPosition) => {
        if (!canPlaceInScene(useGameStore.getState().activeScene, asset.url, asset.name)) return false;
        get().cancelPreview();
        const objects = get().objects;
        const object = createCustomPlacedObject(asset, nearPosition);
        set({ objects: [...objects, object], selectedObjectId: object.id, mode: "build", pendingPurchase: { id: object.id, cost: getShopPrice(asset.url, asset.name) } });
        return true;
      },
      addStoredCustomObject: (id, nearPosition) => {
        get().cancelPreview();
        const state = get();
        const stored = state.storedCustomItems.find(object => object.id === id);
        if (!stored || !canPlaceInScene(useGameStore.getState().activeScene, String(stored.metadata.modelUrl), stored.label)) return false;
        const object = { ...stored, scene: useGameStore.getState().activeScene, position: nextPlacement(nearPosition) };
        set({ objects: [...state.objects, object], storedCustomItems: state.storedCustomItems.filter(item => item.id !== id), selectedObjectId: id, mode: "build" });
        recordQuestEvent("PLACE_ITEM", 1, { id: object.assetId, objectId: id });
        return true;
      },
      addAdminCustomObject: (asset, nearPosition) => {
        get().cancelPreview();
        const objects = get().objects;
        const object = createCustomPlacedObject(asset, nearPosition);
        set({ objects: [...objects, object], selectedObjectId: object.id });
        return true;
      },
      selectObject: (selectedObjectId) => {
        if (get().pendingPurchase?.id !== selectedObjectId) get().cancelPreview();
        set({ selectedObjectId });
      },
      updateObjectTransform: (id, transform) =>
        set((state) => ({
          objects: state.objects.map((object) => (object.id === id ? { ...object, ...transform, position: transform.position && !isUserPositionLocked(id) ? constrainBuildPosition(object.scene ?? "town", transform.position) : object.position } : object)),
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
          pendingPurchase: state.pendingPurchase?.id === id ? null : state.pendingPurchase,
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

        get().cancelPreview();

        const clone: SceneObject = {
          ...selected,
          id: createObjectId(),
          position: constrainBuildPosition(selected.scene ?? "town", offsetForDuplicate(selected.position)),
          label: getNextDuplicateLabel(selected, get().objects),
          metadata: { ...selected.metadata, copyBaseLabel: getCopyBaseLabel(selected) },
        };

        set((state) => ({
          objects: [...state.objects, clone],
          selectedObjectId: clone.id,
          pendingPurchase: options?.free ? null : { id: clone.id, cost: getShopPrice(selected.assetId === "custom-model" ? String(selected.metadata.modelUrl) : selected.assetId, selected.label) },
        }));
        return true;
      },
      storeSelectedObject: () => {
        const selectedObjectId = get().selectedObjectId;
        if (!selectedObjectId) {
          return false;
        }

        const selected = get().objects.find(object => object.id === selectedObjectId);
        if (!selected) return false;
        const pending = get().pendingPurchase;
        if (pending && !useQuestStore.getState().spendCoinsForBuild(pending.cost)) return false;
        if (selected.assetId === "custom-model") {
          set(state => ({ objects: state.objects.filter(object => object.id !== selectedObjectId), storedCustomItems: [...state.storedCustomItems, selected], selectedObjectId: null, pendingPurchase: null }));
          return true;
        }

        const result = storeSceneObject(get().objects, get().storedItems, selectedObjectId);
        if (!result.storedObject) {
          return false;
        }

        set({ objects: result.objects, storedItems: result.storedItems, selectedObjectId: null, pendingPurchase: null });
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
        if (isUserPositionLocked(get().selectedObjectId ?? "")) return;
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
          storedCustomItems: [],
          pendingPurchase: null,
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
      partialize: (state) => ({ objects: state.objects.filter(object => object.id !== state.pendingPurchase?.id), storedItems: state.storedItems, storedCustomItems: state.storedCustomItems }),
      merge: (persisted, current) => {
        const saved = persisted as Partial<EditorState> | undefined;
        return {
          ...current,
          ...saved,
          objects: Array.isArray(saved?.objects) ? normalizeLegacyDuplicateLabels(mergeBakedDefaultObjects(saved.objects)) : current.objects,
          storedItems: normalizeStoredItemCounts(saved?.storedItems),
          storedCustomItems: Array.isArray(saved?.storedCustomItems) ? saved.storedCustomItems : [],
          pendingPurchase: null,
        };
      },
    }
  )
);

useGameStore.subscribe((state, previous) => {
  if (state.activeScene !== previous.activeScene) useEditorStore.getState().setMode("walk");
});

export function isPositionLocked(id: string, unlockedIds: readonly string[]) {
  return (isDefaultBuildObjectId(id) || townLayoutItems.some(item => item.id === id)) && !unlockedIds.includes(id);
}
function isUserPositionLocked(id: string): boolean {
  const editor = useEditorStore.getState();
  const admin = useAdminLayoutStore.getState();
  return editor.mode === "build" && !(admin.isUnlocked && admin.isDragEnabled && admin.isMovementUnlocked) && isPositionLocked(id, editor.unlockedPositionIds);
}
