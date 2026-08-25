import type { SceneId } from "../game/sceneIds.ts";
import type { Vec3 } from "../types.ts";
import { roomExitPosition } from "./roomLayout.ts";

export const INTERIOR_EXIT_LAYOUT_IDS = [
  "room-exit",
  "tent-exit",
  "camp-exit",
  "coffee-shop-exit",
  "flower-shop-exit",
  "music-shop-exit",
] as const;

export type InteriorExitLayoutId = (typeof INTERIOR_EXIT_LAYOUT_IDS)[number];

export type InteriorExitTransform = {
  position: Vec3;
  rotationY: number;
  scaleMultiplier: number;
};

export type InteriorExitLayoutItem = {
  id: InteriorExitLayoutId;
  label: string;
  scene: SceneId;
  position: Vec3;
};

export const interiorExitLayoutItems: readonly InteriorExitLayoutItem[] = [
  { id: "room-exit", label: "Exit", scene: "room", position: [...roomExitPosition] },
  { id: "tent-exit", label: "Exit", scene: "tentRoom", position: [0, 0, 6.55] },
  { id: "camp-exit", label: "Exit", scene: "campArea", position: [0, 0, 5.15] },
  { id: "coffee-shop-exit", label: "Exit", scene: "coffeeShop", position: [0, 0, 3.15] },
  { id: "flower-shop-exit", label: "Exit", scene: "flowerShop", position: [0, 0, 3.15] },
  { id: "music-shop-exit", label: "Exit", scene: "musicShop", position: [1.7, 0.2, -3.5] },
];

export function isInteriorExitLayoutId(value: string): value is InteriorExitLayoutId {
  return (INTERIOR_EXIT_LAYOUT_IDS as readonly string[]).includes(value);
}

export function getInteriorExitAdminTransform(
  id: InteriorExitLayoutId,
  overrides: Partial<Record<InteriorExitLayoutId, InteriorExitTransform>>,
): InteriorExitTransform {
  const override = overrides[id];
  if (override) return { ...override, position: [...override.position] };
  const item = interiorExitLayoutItems.find((candidate) => candidate.id === id);
  if (!item) throw new Error(`Missing interior exit layout: ${id}`);
  return { position: [...item.position], rotationY: 0, scaleMultiplier: 1 };
}

export function resolveInteriorExitLayout(
  id: InteriorExitLayoutId,
  overrides: Partial<Record<InteriorExitLayoutId, InteriorExitTransform>>,
) {
  const item = interiorExitLayoutItems.find((candidate) => candidate.id === id);
  if (!item) throw new Error(`Missing interior exit layout: ${id}`);
  return { ...item, ...getInteriorExitAdminTransform(id, overrides) };
}
