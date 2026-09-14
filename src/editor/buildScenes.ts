import type { SceneId } from "../game/sceneIds";
import type { Vec3 } from "../types";
import { getShopCategory } from "./shopCatalog";

export const ROOM_BUILD_BOUNDS = {
  room: { minX: -3.4, maxX: 3.5, minZ: -2.15, maxZ: 4.1 },
  campArea: { minX: -6.2, maxX: 6.2, minZ: -5.8, maxZ: 5.35 },
};
export function canBuildInScene(scene: SceneId) {
  return scene === "town" || scene === "room" || scene === "campArea";
}
export function isObjectInScene(object: { scene?: SceneId }, scene: SceneId) {
  return (object.scene ?? "town") === scene;
}
export function canPlaceInScene(scene: SceneId, id: string, name: string) {
  const category = getShopCategory(id, name);
  return canBuildInScene(scene) && (scene === "town" || (category !== "Buildings" && category !== "Nature"));
}
export function constrainBuildPosition(scene: SceneId, position: Vec3): Vec3 {
  if (scene !== "room" && scene !== "campArea") return position;
  const bounds = ROOM_BUILD_BOUNDS[scene];
  const x = Math.max(bounds.minX, Math.min(bounds.maxX, position[0]));
  const z = Math.max(bounds.minZ, Math.min(bounds.maxZ, position[2]));
  // Keep camp placement inside its circular floor, including at the corners.
  const factor = scene === "campArea" ? Math.min(1, 7 / Math.hypot(x, z)) : 1;
  return [x * factor, position[1], z * factor];
}
