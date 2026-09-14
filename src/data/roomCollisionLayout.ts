import type { Vec3 } from "../types.ts";
import { resolveGameplaySurfaces, type GameplayColliderConfig } from "../game/gameplaySurfaces.ts";

// ponytail: eight named boxes cover this room; add entries here if more furniture needs separate shapes.
export const roomCollisionItems = [
  { id: "room-collision-bed", label: "Bed collision" },
  { id: "room-collision-desk", label: "Desk collision" },
  { id: "room-collision-chair", label: "Chair collision" },
  { id: "room-collision-bedside", label: "Bedside cabinet collision" },
  { id: "room-collision-wardrobe", label: "Wardrobe collision" },
  { id: "room-collision-suitcase", label: "Suitcase collision" },
  { id: "room-collision-extra-1", label: "Extra collision 1" },
  { id: "room-collision-extra-2", label: "Extra collision 2" },
] as const;

export type RoomCollisionId = (typeof roomCollisionItems)[number]["id"];
export const ROOM_COLLISION_IDS = roomCollisionItems.map(({ id }) => id);
type RoomCollisionTransform = {
  position: Vec3;
  rotationY: number;
  scaleMultiplier: number;
  gameplayCollider?: GameplayColliderConfig | { mode: "none" };
};

export function isRoomCollisionId(id: string): id is RoomCollisionId {
  return (ROOM_COLLISION_IDS as readonly string[]).includes(id);
}

const ROOM_COLLISION_DEFAULTS: Partial<Record<RoomCollisionId, RoomCollisionTransform>> = {
  "room-collision-bedside": {
    position: [-0.9, 0, -1.9], rotationY: 0, scaleMultiplier: 1,
    gameplayCollider: { mode: "block", width: 0.6, depth: 0.5, height: 0.7, offset: [0, 0, 0], rampDirection: -1 },
  },
  "room-collision-bed": {
    position: [-2.3, -0.8, -2], rotationY: 0, scaleMultiplier: 1,
    gameplayCollider: { mode: "block", width: 2, depth: 7.7, height: 1.5, offset: [0, 0, 0], rampDirection: -1 },
  },
  "room-collision-desk": {
    position: [1.8, 0, -1.5], rotationY: 0, scaleMultiplier: 1,
    gameplayCollider: { mode: "block", width: 2.8, depth: 1.5, height: 2, offset: [0, 0, 0], rampDirection: -1 },
  },
};

export function getRoomCollisionTransform(id: RoomCollisionId): RoomCollisionTransform {
  const saved = ROOM_COLLISION_DEFAULTS[id];
  if (saved) return structuredClone(saved);
  return { position: [0, 0, 0], rotationY: 0, scaleMultiplier: 1, gameplayCollider: { mode: "none" } };
}

export function resolveRoomCollisionSurfaces(overrides: Partial<Record<RoomCollisionId, RoomCollisionTransform>>) {
  return resolveGameplaySurfaces(roomCollisionItems.map(({ id }) => {
    const transform = overrides[id] ?? getRoomCollisionTransform(id);
    return {
      id,
      assetId: "custom-model" as const,
      position: transform.position,
      rotation: [0, transform.rotationY, 0] as Vec3,
      scale: [1, 1, 1] as Vec3,
      metadata: { gameplayCollider: transform.gameplayCollider ?? { mode: "none" } },
    };
  })).map(surface => surface.mode === "block" ? { ...surface, mode: "platform" as const } : surface);
}
