import { roomEditableAssets } from "../../data/roomLayout.ts";
import { townEditableAssets } from "../../data/townLayout.ts";
import type { SceneId } from "../../store/gameStore.ts";
import type { AdminLayoutAssetId } from "../../store/adminLayoutStore.ts";

export type AdminLayoutAssetOption = { id: AdminLayoutAssetId; label: string };

export function getAdminAssetsForScene(scene: SceneId): readonly AdminLayoutAssetOption[] {
  return scene === "room" ? roomEditableAssets : townEditableAssets;
}

export function getAdminAssetPickerLabel(scene: SceneId) {
  return scene === "room" ? "Room asset" : "Town asset";
}
