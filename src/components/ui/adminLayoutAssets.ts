import { roomCollisionItems } from "../../data/roomCollisionLayout.ts";
import { roomEditableAssets } from "../../data/roomLayout.ts";
import { townEditableAssets } from "../../data/townLayout.ts";
import type { SceneId } from "../../store/gameStore.ts";
import type { AdminLayoutAssetId } from "../../store/adminLayoutStore.ts";
import { interiorNpcLayoutItems } from "../../data/interiorNpcLayout.ts";
import { interiorExitLayoutItems } from "../../data/interiorExitLayout.ts";

export type AdminLayoutAssetOption = { id: AdminLayoutAssetId; label: string };

export function getAdminAssetsForScene(scene: SceneId): readonly AdminLayoutAssetOption[] {
  const npcs = interiorNpcLayoutItems.filter((item) => item.scene === scene).map(({ id, label }) => ({ id, label }));
  const exits = interiorExitLayoutItems.filter((item) => item.scene === scene).map(({ id, label }) => ({ id, label }));
  if (npcs.length > 0 || exits.length > 0) return scene === "room" ? [...roomEditableAssets, ...roomCollisionItems, ...exits] : [...npcs, ...exits];
  return townEditableAssets;
}

export function getAdminAssetPickerLabel(scene: SceneId) {
  if (scene === "room" || interiorNpcLayoutItems.some((item) => item.scene === scene) || interiorExitLayoutItems.some((item) => item.scene === scene)) return "Room item";
  return "Town asset";
}
