import type { TownAssetId } from "../data/assetRegistry.ts";
import type { Vec3 } from "../types.ts";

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

export function getSuggestedGameplayCollider(assetId: TownAssetId): GameplayColliderConfig | null {
  const building = BUILDING_PRESETS[assetId];
  if (building) return config("block", building[0], building[2], building[1]);
  if (assetId === "rock-small") return config("platform", 0.95, 1.15, 0.85);
  if (assetId === "rock-wide") return config("platform", 1.05, 1.4, 0.82);
  if (assetId === "stone-path-stairs" || assetId === "stone-path-slope") return config("ramp", 5.35, 6, 4.2);
  if (assetId === "train-station-floor") return config("platform", 8.5, 8.5, 1.1);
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
    if (surface.mode === "block" || surface.mode === "platform") {
      if (feetY < top - 0.04) return true;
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
