import { assetsById, type AssetId } from "../data/assets.ts";
import type { DefaultBuildObject } from "../data/defaultBuildLayout.ts";
import type { Vec3 } from "../types.ts";

export type StoredItemCounts = Partial<Record<AssetId, number>>;
export const RETIRED_BASE_OBJECT_ID = "95990ba0-964e-47c5-86da-5271acfadcec";

export function removeRetiredBaseObjects(objects: DefaultBuildObject[]) {
  return objects.filter((object) => object.id !== RETIRED_BASE_OBJECT_ID && object.assetId !== "lightbulb");
}

export const HEIGHT_STEP = 0.25;
export const MIN_HEIGHT = -1;
export const MAX_HEIGHT = 5;

export type AssetTransformLimits = {
  minScale: number;
  minHeight: number;
  maxHeight: number;
};

const DEFAULT_TRANSFORM_LIMITS: AssetTransformLimits = { minScale: 0.18, minHeight: MIN_HEIGHT, maxHeight: MAX_HEIGHT };
const WATER_TRANSFORM_LIMITS: AssetTransformLimits = { minScale: 0.02, minHeight: -5, maxHeight: 10 };
const CANAL_TRANSFORM_LIMITS: AssetTransformLimits = { minScale: 0.0000005, minHeight: -5, maxHeight: 10 };

export function getAssetTransformLimits(assetId: AssetId): AssetTransformLimits {
  if (assetId === "canal") return CANAL_TRANSFORM_LIMITS;
  return assetId === "pond" || assetId === "waterfall" ? WATER_TRANSFORM_LIMITS : DEFAULT_TRANSFORM_LIMITS;
}

export function adjustHeight(
  position: Vec3,
  direction: -1 | 1,
  limits: Pick<AssetTransformLimits, "minHeight" | "maxHeight"> = DEFAULT_TRANSFORM_LIMITS
): Vec3 {
  const y = Math.max(limits.minHeight, Math.min(limits.maxHeight, position[1] + direction * HEIGHT_STEP));
  return [position[0], Math.round(y * 1000) / 1000, position[2]];
}

export function adjustScale(scale: Vec3, direction: -1 | 1, minScale = DEFAULT_TRANSFORM_LIMITS.minScale): Vec3 {
  const multiplier = direction > 0 ? 1.12 : 1 / 1.12;
  const precision = minScale < 0.001 ? 1_000_000_000 : 1000;
  return scale.map((value) => Math.max(minScale, Math.min(5, Math.round(value * multiplier * precision) / precision))) as Vec3;
}

export function normalizeStoredItemCounts(value: unknown): StoredItemCounts {
  if (!value || typeof value !== "object") {
    return {};
  }

  return Object.fromEntries(
    Object.entries(value).flatMap(([id, count]) =>
      id in assetsById && typeof count === "number" && count > 0 ? [[id, Math.floor(count)]] : []
    )
  ) as StoredItemCounts;
}

export function storeSceneObject(objects: DefaultBuildObject[], storedItems: StoredItemCounts, id: string) {
  const storedObject = objects.find((object) => object.id === id);
  if (!storedObject) {
    return { objects, storedItems, storedObject: undefined };
  }

  return {
    objects: objects.filter((object) => object.id !== id),
    storedItems: {
      ...storedItems,
      [storedObject.assetId]: (storedItems[storedObject.assetId] ?? 0) + 1,
    },
    storedObject,
  };
}

export function takeStoredItem(storedItems: StoredItemCounts, assetId: AssetId) {
  const count = storedItems[assetId] ?? 0;
  if (count < 1) {
    return { taken: false as const, storedItems };
  }

  const next = { ...storedItems, [assetId]: count - 1 };
  if (next[assetId] === 0) {
    delete next[assetId];
  }

  return { taken: true as const, storedItems: next };
}
