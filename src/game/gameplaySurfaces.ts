import type { TownAssetId } from "../data/assetRegistry.ts";
import type { SceneId } from "./sceneIds.ts";
import type { Vec3 } from "../types.ts";
import {
  resolveInteriorNpcLayoutsForScene,
  type InteriorNpcLayoutId,
  type InteriorNpcTransform,
} from "../data/interiorNpcLayout.ts";

export type GameplayColliderMode = "none" | "block" | "platform" | "ramp";

export type GameplayColliderConfig = {
  mode: GameplayColliderMode;
  width: number;
  depth: number;
  height: number;
  offset: Vec3;
  rampDirection: -1 | 1;
};

export type GameplaySurface = {
  id: string;
  mode: Exclude<GameplayColliderMode, "none">;
  center: Vec3;
  rotationY: number;
  width: number;
  depth: number;
  height: number;
  rampDirection: -1 | 1;
};

export type GameplaySurfaceSceneObject = {
  id: string;
  assetId: TownAssetId;
  position: Vec3;
  rotation: Vec3;
  scale: Vec3;
  metadata: Record<string, unknown>;
};

const BUILDING_PRESETS: Partial<Record<TownAssetId, [number, number, number]>> = {
  house: [3.5, 3.2, 3.45],
  "collab-shop": [4.4, 4.2, 3.7],
  "farm-building": [5.4, 4.4, 4.6],
  "town-hall": [6.2, 6.1, 5.4],
  "coffee-shop": [5.9, 5.2, 4.8],
  "gardening-shop": [4.7, 4.9, 3.8],
  "kiosk-shop": [3.8, 4.2, 3.3],
  "misc-shop": [4.8, 5.8, 4.25],
  hospital: [6.5, 6.2, 5.3],
  hotel: [6.5, 7.2, 5.5],
  "train-station": [8.2, 5.5, 4.8],
  "railway-tunnel": [5.4, 4.5, 5.1],
};

const DEFAULT_CONFIG: GameplayColliderConfig = {
  mode: "block",
  width: 2,
  depth: 2,
  height: 2,
  offset: [0, 0, 0],
  rampDirection: -1,
};

const SHOP_GAMEPLAY_SURFACES: Partial<Record<SceneId, GameplaySurface[]>> = {
  tentRoom: [
    shopFloor("tentRoom-floor", 7.02, 14.27, 0.4),
    shopBlock("tentRoom-left-sofa", -2.23, 2.87, 1.88, 4.28, 1.45),
    shopBlock("tentRoom-lounge-chair", -0.23, 2.92, 1.46, 2.42, 0.75),
    shopBlock("tentRoom-counter", 0.69, 0.66, 2.1, 1.87, 1.46),
    shopBlock("tentRoom-center-shelf", 1.52, -3.2, 1.18, 3.15, 1.25),
    shopBlock("tentRoom-left-shelves", -2.9, -3.18, 0.8, 6.17, 1.9),
    shopBlock("tentRoom-back-shelf", -0.91, -6.39, 0.61, 0.51, 4.39),
    shopBlock("tentRoom-back-plant", 2.9, -5.91, 1.21, 1.01, 2.4),
  ],
  coffeeShop: [
    shopFloor("coffeeShop-floor", 6.8, 6.8),
    shopBlock("coffeeShop-left-counter", -2.7, 0, 1.1, 4.6, 2.2),
    shopBlock("coffeeShop-back-counter", -0.55, -2.85, 4.25, 0.95, 2.2),
    shopBlock("coffeeShop-stove", -2.48, 2.49, 1.33, 1.23, 1.82),
    shopBlock("coffeeShop-fridge", 2.63, -2.46, 1.47, 1.3, 3.97),
    shopBlock("coffeeShop-front-table", 1.19, 2.67, 1.55, 1.59, 1.4),
    shopBlock("coffeeShop-front-chair-left", 0.36, 2.6, 0.98, 0.86, 1.46),
    shopBlock("coffeeShop-front-chair-right", 2.07, 2.55, 0.93, 0.81, 1.46),
    shopBlock("coffeeShop-back-table", 1.19, -0.72, 1.55, 1.59, 1.4),
    shopBlock("coffeeShop-back-chair-left", 0.36, -0.78, 0.98, 0.86, 1.46),
    shopBlock("coffeeShop-back-chair-right", 2.07, -0.7, 0.93, 0.81, 1.46),
  ],
  flowerShop: [
    shopFloor("flowerShop-floor", 7.1, 6.78, 0.23),
    shopBlock("flowerShop-left-shelves", -3.06, 0.1, 0.48, 5.65, 3.2),
    shopBlock("flowerShop-back-display", 1.28, -2.64, 3.86, 0.72, 1.15),
    shopBlock("flowerShop-back-planter", -1.97, -2.7, 1.18, 0.98, 2.33),
    shopBlock("flowerShop-planter-a", -1.79, 0.58, 0.72, 0.7, 1.31),
    shopBlock("flowerShop-planter-b", -1.93, 1.34, 0.81, 0.85, 0.98),
    shopBlock("flowerShop-planter-c", -2.44, 2.48, 0.9, 1.52, 0.94),
    shopBlock("flowerShop-planter-d", -1.93, -0.62, 0.81, 0.85, 0.98),
    shopBlock("flowerShop-planter-e", -1.49, -0.05, 0.6, 0.62, 1.29),
    shopBlock("flowerShop-planter-f", -1.79, -1.38, 0.72, 0.7, 1.31),
  ],
  musicShop: [
    shopFloor("musicShop-floor", 7.1, 6.8, 0.2),
    shopBlock("musicShop-back-shelf", -0.55, -2.7, 1.8, 0.9, 1.6),
    shopBlock("musicShop-grand-piano", -0.45, -0.1, 4.2, 3.4, 2.2),
    shopBlock("musicShop-left-display", -2.85, 1.85, 0.9, 1.5, 1.4),
  ],
};

export function getShopGameplaySurfaces(
  scene: SceneId,
  overrides: Partial<Record<InteriorNpcLayoutId, InteriorNpcTransform>> = {},
): readonly GameplaySurface[] {
  const surfaces = SHOP_GAMEPLAY_SURFACES[scene] ?? [];
  const npcSurfaces = resolveInteriorNpcLayoutsForScene(scene, overrides).map((npc) => {
    const [width, depth, height] = npc.colliderSize.map((value) => value * npc.scaleMultiplier) as Vec3;
    return {
      id: npc.colliderId,
      mode: "block" as const,
      center: [npc.position[0], npc.position[1] + height / 2, npc.position[2]] as Vec3,
      rotationY: npc.rotationY,
      width,
      depth,
      height,
      rampDirection: -1 as const,
    };
  });
  return npcSurfaces.length > 0 ? [...surfaces, ...npcSurfaces] : surfaces;
}

export function getSuggestedGameplayCollider(assetId: TownAssetId): GameplayColliderConfig | null {
  const building = BUILDING_PRESETS[assetId];
  if (building) return config("block", building[0], building[2], building[1]);
  if (assetId === "rock-small") return config("platform", 0.95, 1.15, 0.85);
  if (assetId === "rock-wide") return config("platform", 1.05, 1.4, 0.82);
  if (assetId === "stone-path-stairs" || assetId === "stone-path-slope") return config("ramp", 5.35, 6, 4.2);
  if (assetId === "train-station-floor") return config("platform", 8.5, 8.5, 1.1);

  // Suggested presets for common scenery and props
  if (assetId === "tree") return config("block", 1.2, 1.2, 5.0);
  if (assetId === "campfire") return config("block", 1.2, 1.2, 0.8);
  if (assetId === "pond") return config("platform", 9.4, 9.4, 1.0);
  if (assetId === "canal") return config("platform", 6.0, 2.0, 0.15);
  if (assetId === "railway") return config("platform", 6.0, 2.0, 0.1);
  if (assetId === "train-barrier") return config("block", 4.2, 0.4, 1.2);
  if (assetId === "train") return config("block", 8.5, 2.4, 3.2);
  if (assetId === "music-shop-guitar-1" || assetId === "music-shop-guitar-2") return config("block", 0.8, 0.55, 1.8);
  if (assetId === "music-shop-piano") return config("block", 2.4, 1.4, 1.4);

  if (assetId === "bench") return config("platform", 2.0, 0.8, 0.65);
  if (assetId === "bench-short") return config("platform", 1.2, 0.8, 0.65);

  if (assetId === "fence" || assetId === "fence-gate" || assetId === "fence-curved") {
    return config("block", 2.0, 0.4, 1.0);
  }

  if (assetId === "cart" || assetId === "ice-cream-cart") {
    return config("block", 2.2, 1.5, 1.8);
  }
  if (assetId === "market-stalls") return config("block", 2.8, 1.6, 2.4);
  if (assetId === "stall-basic" || assetId === "stall-red" || assetId === "stall-green" || assetId === "shop-booth") {
    return config("block", 1.5, 1.1, 1.8);
  }
  if (assetId === "stall-bench" || assetId === "craft-table") {
    return config("platform", 1.4, 0.7, 0.75);
  }

  // Road and path tiles
  if (
    assetId === "road" ||
    assetId === "road-bend" ||
    assetId === "floor-stone" ||
    assetId === "grass-floor" ||
    assetId === "water-floor" ||
    assetId === "sand-floor"
  ) {
    return config("platform", 2.0, 2.0, 0.1);
  }

  if (
    assetId === "stone-path-straight" ||
    assetId === "stone-path-turn" ||
    assetId === "stone-path-corner" ||
    assetId === "stone-path-cross" ||
    assetId === "stone-path-cross-alt" ||
    assetId === "stone-path-end" ||
    assetId === "path-stone-glb"
  ) {
    return config("platform", 2.0, 2.0, 0.12);
  }
  if (assetId === "stone-long") return config("platform", 6.0, 2.0, 0.12);
  if (assetId === "path-stone") return config("platform", 0.9, 0.56, 0.08);

  return null;
}

export function getGameplayColliderConfig(
  assetId: TownAssetId,
  metadata: Record<string, unknown>,
): GameplayColliderConfig | null {
  if (Object.prototype.hasOwnProperty.call(metadata, "gameplayCollider")) {
    return normalizeGameplayCollider(metadata.gameplayCollider);
  }
  return getSuggestedGameplayCollider(assetId);
}

export function normalizeGameplayCollider(value: unknown): GameplayColliderConfig | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Partial<GameplayColliderConfig>;
  if (candidate.mode === "none") return null;
  if (candidate.mode !== "block" && candidate.mode !== "platform" && candidate.mode !== "ramp") return null;
  const offset: Vec3 = Array.isArray(candidate.offset) && candidate.offset.length === 3
    ? [finiteNumber(candidate.offset[0], 0), finiteNumber(candidate.offset[1], 0), finiteNumber(candidate.offset[2], 0)]
    : [...DEFAULT_CONFIG.offset];
  return {
    mode: candidate.mode as Exclude<GameplayColliderMode, "none">,
    width: positiveNumber(candidate.width, DEFAULT_CONFIG.width),
    depth: positiveNumber(candidate.depth, DEFAULT_CONFIG.depth),
    height: positiveNumber(candidate.height, DEFAULT_CONFIG.height),
    offset,
    rampDirection: candidate.rampDirection === 1 ? 1 : -1,
  };
}

export function resolveGameplaySurfaces(objects: readonly GameplaySurfaceSceneObject[]): GameplaySurface[] {
  const surfaces: GameplaySurface[] = [];
  for (const object of objects) {
    const collider = getGameplayColliderConfig(object.assetId, object.metadata);
    if (!collider || collider.mode === "none") continue;
    const [offsetX, offsetZ] = rotateGameplayOffset(collider.offset[0], collider.offset[2], object.rotation[1]);
    surfaces.push({
      id: object.id,
      mode: collider.mode,
      center: [
        object.position[0] + offsetX,
        object.position[1] + collider.offset[1] + collider.height / 2,
        object.position[2] + offsetZ,
      ],
      rotationY: object.rotation[1],
      width: collider.width,
      depth: collider.depth,
      height: collider.height,
      rampDirection: collider.rampDirection,
    });
  }
  return surfaces;
}

export function worldToGameplayLocal(point: [number, number], center: [number, number], rotationY: number): [number, number] {
  const dx = point[0] - center[0];
  const dz = point[1] - center[1];
  const cosine = Math.cos(rotationY);
  const sine = Math.sin(rotationY);
  return [cosine * dx - sine * dz, sine * dx + cosine * dz];
}

export function getGameplaySurfaceHeight(surface: GameplaySurface, x: number, z: number): number | null {
  if (surface.mode === "block") return null;
  const [localX, localZ] = worldToGameplayLocal([x, z], [surface.center[0], surface.center[2]], surface.rotationY);
  if (Math.abs(localX) > surface.width / 2 || Math.abs(localZ) > surface.depth / 2) return null;
  const bottom = surface.center[1] - surface.height / 2;
  if (surface.mode === "platform") return bottom + surface.height;
  const progress = clamp01(0.5 + (localZ / surface.depth) * surface.rampDirection);
  return bottom + progress * surface.height;
}

export function getGameplaySupportHeight(
  surfaces: readonly GameplaySurface[],
  x: number,
  z: number,
  maximumHeight = Number.POSITIVE_INFINITY,
) {
  let supportHeight = 0;
  for (const surface of surfaces) {
    const height = getGameplaySurfaceHeight(surface, x, z);
    if (height !== null && height <= maximumHeight + 0.001 && height > supportHeight) supportHeight = height;
  }
  return supportHeight;
}

export function resolveHorizontalGameplayMovement({
  from,
  to,
  feetY,
  radius,
  surfaces,
  maxStepHeight = 0.48,
}: {
  from: [number, number];
  to: [number, number];
  feetY: number;
  radius: number;
  surfaces: readonly GameplaySurface[];
  maxStepHeight?: number;
}): [number, number] {
  let x = from[0];
  let z = from[1];
  if (!isGameplayPositionBlocked(to[0], z, feetY, radius, maxStepHeight, surfaces)) x = to[0];
  if (!isGameplayPositionBlocked(x, to[1], feetY, radius, maxStepHeight, surfaces)) z = to[1];
  return [x, z];
}

function isGameplayPositionBlocked(
  x: number,
  z: number,
  feetY: number,
  radius: number,
  maxStepHeight: number,
  surfaces: readonly GameplaySurface[],
) {
  for (const surface of surfaces) {
    const [localX, localZ] = worldToGameplayLocal([x, z], [surface.center[0], surface.center[2]], surface.rotationY);
    if (Math.abs(localX) > surface.width / 2 + radius || Math.abs(localZ) > surface.depth / 2 + radius) continue;
    const bottom = surface.center[1] - surface.height / 2;
    const top = bottom + surface.height;
    if (surface.mode === "block") {
      if (feetY < top - 0.04) return true;
      continue;
    }
    if (surface.mode === "platform") {
      if (feetY < top - maxStepHeight) return true;
      continue;
    }
    const rampHeight = getGameplaySurfaceHeight(surface, x, z);
    if (rampHeight !== null && rampHeight > feetY + maxStepHeight) return true;
  }
  return false;
}

function config(mode: GameplayColliderConfig["mode"], width: number, depth: number, height: number): GameplayColliderConfig {
  return { mode, width, depth, height, offset: [0, 0, 0], rampDirection: -1 };
}

function shopBlock(id: string, x: number, z: number, width: number, depth: number, height: number): GameplaySurface {
  return { id, mode: "block", center: [x, height / 2, z], rotationY: 0, width, depth, height, rampDirection: -1 };
}

function shopFloor(id: string, width: number, depth: number, top = 0): GameplaySurface {
  return { id, mode: "platform", center: [0, top - 0.025, 0], rotationY: 0, width, depth, height: 0.05, rampDirection: -1 };
}

function rotateGameplayOffset(x: number, z: number, rotationY: number): [number, number] {
  const cosine = Math.cos(rotationY);
  const sine = Math.sin(rotationY);
  return [cosine * x + sine * z, -sine * x + cosine * z];
}

function finiteNumber(value: unknown, fallback: number) {
  return typeof value === "number" && Number.isFinite(value) ? value : fallback;
}

function positiveNumber(value: unknown, fallback: number) {
  return Math.max(0.05, finiteNumber(value, fallback));
}

function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}
