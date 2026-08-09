import type { Vec3 } from "../types";
import { AUTHORED_ADMIN_TRANSFORMS } from "./authoredAdminTransforms.ts";

export const ROOM_EDITABLE_ASSET_IDS = [
  "room-whiteboard",
  "room-wall-frame-left",
  "room-wall-frame-right",
  "room-photo-frame",
] as const;

export type RoomEditableAssetId = (typeof ROOM_EDITABLE_ASSET_IDS)[number];

export type RoomLayoutItem = {
  id: RoomEditableAssetId;
  label: string;
  position: Vec3;
  rotationY: number;
  scale: number;
};

type RoomLayoutTransform = {
  position: Vec3;
  rotationY: number;
  scaleMultiplier: number;
};

export const roomEditableAssets = [
  { id: "room-whiteboard", label: "Whiteboard" },
  { id: "room-wall-frame-left", label: "Left Wall Frame" },
  { id: "room-wall-frame-right", label: "Right Wall Frame" },
  { id: "room-photo-frame", label: "Photo Frame" },
] as const satisfies ReadonlyArray<{ id: RoomEditableAssetId; label: string }>;

const baseRoomLayoutItems: readonly RoomLayoutItem[] = [
  { id: "room-whiteboard", label: "Whiteboard", position: [-2.72, 1.72, -2.34], rotationY: 0, scale: 1 },
  { id: "room-wall-frame-left", label: "Left Wall Frame", position: [-0.95, 2.08, -2.38], rotationY: 0, scale: 1 },
  { id: "room-wall-frame-right", label: "Right Wall Frame", position: [-0.08, 2.08, -2.38], rotationY: 0, scale: 1 },
  { id: "room-photo-frame", label: "Photo Frame", position: [-0.45, 1.75, -2.38], rotationY: 0, scale: 1 },
];

export const roomLayoutItems: readonly RoomLayoutItem[] = baseRoomLayoutItems.map((item) => {
  const authored = AUTHORED_ADMIN_TRANSFORMS[item.id];
  return authored
    ? {
        ...item,
        position: [...authored.position],
        rotationY: authored.rotationY,
        scale: item.scale * authored.scaleMultiplier,
      }
    : item;
});

export const roomExitPosition: Vec3 = [-3.3, 0, 1.35];

export function applyRoomLayoutOverrides(
  items: readonly RoomLayoutItem[],
  overrides: Partial<Record<RoomEditableAssetId, RoomLayoutTransform>>
): RoomLayoutItem[] {
  return items.map((item) => {
    const override = overrides[item.id];
    return override
      ? {
          ...item,
          position: [...override.position],
          rotationY: override.rotationY,
          scale: item.scale * override.scaleMultiplier,
        }
      : item;
  });
}

export function getRoomLayoutTransform(
  assetId: RoomEditableAssetId,
  overrides: Partial<Record<RoomEditableAssetId, RoomLayoutTransform>>
) {
  const item = applyRoomLayoutOverrides(roomLayoutItems, overrides).find((candidate) => candidate.id === assetId);
  if (!item) {
    throw new Error(`Missing editable room asset: ${assetId}`);
  }
  return item;
}
