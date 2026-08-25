import type { SceneId } from "../game/sceneIds.ts";
import type { Vec3 } from "../types.ts";

export const INTERIOR_NPC_LAYOUT_IDS = [
  "main-town-police",
  "main-town-business-man",
  "coffee-shop-chef",
  "flower-shop-farmer",
  "music-shop-streamer",
] as const;

export type InteriorNpcLayoutId = (typeof INTERIOR_NPC_LAYOUT_IDS)[number];

export type InteriorNpcTransform = {
  position: Vec3;
  rotationY: number;
  scaleMultiplier: number;
};

export type InteriorNpcLayoutItem = {
  id: InteriorNpcLayoutId;
  label: string;
  scene: SceneId;
  position: Vec3;
  rotationY: number;
  scale: number;
  colliderId: string;
  colliderSize: Vec3;
  hotspotId?: string;
  defaultScaleMultiplier?: number;
};

export const interiorNpcLayoutItems: readonly InteriorNpcLayoutItem[] = [
  { id: "main-town-police", label: "Police", scene: "tentRoom", position: [2.06, 0.48, -5.74], rotationY: 0, scale: 0.75, colliderId: "tentRoom-police", colliderSize: [1.4, 1.3, 2.2], hotspotId: "main-town-police" },
  { id: "main-town-business-man", label: "Business Man", scene: "tentRoom", position: [-1, 0.4, 5], rotationY: Math.PI / 2, scale: 0.75, colliderId: "tentRoom-business-man", colliderSize: [1.4, 1.3, 2.2], hotspotId: "main-town-business-man" },
  { id: "coffee-shop-chef", label: "Chef", scene: "coffeeShop", position: [-1.5, 0.2, -1], rotationY: 0, scale: 0.55, colliderId: "coffeeShop-chef", colliderSize: [0.65, 0.65, 2.05], hotspotId: "coffee-shop-chef", defaultScaleMultiplier: 1.6 },
  { id: "flower-shop-farmer", label: "Farmer", scene: "flowerShop", position: [-0.5, 0.2, -1.35], rotationY: 0, scale: 0.55, colliderId: "flowerShop-farmer", colliderSize: [0.65, 0.65, 2.05], hotspotId: "flower-shop-farmer", defaultScaleMultiplier: 1.6 },
  { id: "music-shop-streamer", label: "Streamer", scene: "musicShop", position: [1, 0.2, -0.5], rotationY: Math.PI / 4, scale: 0.55, colliderId: "musicShop-streamer", colliderSize: [0.65, 0.65, 2.05], hotspotId: "music-shop-streamer", defaultScaleMultiplier: 1.6 },
];

export function isInteriorNpcLayoutId(value: string): value is InteriorNpcLayoutId {
  return (INTERIOR_NPC_LAYOUT_IDS as readonly string[]).includes(value);
}

export function getInteriorNpcAdminTransform(
  id: InteriorNpcLayoutId,
  overrides: Partial<Record<InteriorNpcLayoutId, InteriorNpcTransform>>,
): InteriorNpcTransform {
  const override = overrides[id];
  if (override) return { ...override, position: [...override.position] };
  const item = interiorNpcLayoutItems.find((candidate) => candidate.id === id);
  if (!item) throw new Error(`Missing interior NPC layout: ${id}`);
  return { position: [...item.position], rotationY: item.rotationY, scaleMultiplier: item.defaultScaleMultiplier ?? 1 };
}

export function resolveInteriorNpcLayout(
  id: InteriorNpcLayoutId,
  overrides: Partial<Record<InteriorNpcLayoutId, InteriorNpcTransform>>,
) {
  const item = interiorNpcLayoutItems.find((candidate) => candidate.id === id);
  if (!item) throw new Error(`Missing interior NPC layout: ${id}`);
  const transform = getInteriorNpcAdminTransform(id, overrides);
  return { ...item, position: transform.position, rotationY: transform.rotationY, scale: item.scale * transform.scaleMultiplier, scaleMultiplier: transform.scaleMultiplier };
}

export function resolveInteriorNpcLayoutsForScene(
  scene: SceneId,
  overrides: Partial<Record<InteriorNpcLayoutId, InteriorNpcTransform>>,
) {
  return interiorNpcLayoutItems.filter((item) => item.scene === scene).map((item) => resolveInteriorNpcLayout(item.id, overrides));
}
