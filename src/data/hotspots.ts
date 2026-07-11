import type { ModalContent, Vec3 } from "../types";
import type { SceneId } from "../store/gameStore";
import type { AdminLayoutContent } from "../store/adminLayoutStore";
import { getRoomLayoutTransform, roomExitPosition, type RoomEditableAssetId } from "./roomLayout.ts";
import { townHotspotPositions, townLayoutItems, type TownLayoutPositionOverrides } from "./townLayout.ts";

export type Hotspot = {
  id: string;
  label: string;
  scene: SceneId;
  position: Vec3;
  radius: number;
  markerHeight?: number;
  actionLabel?: string;
  action?: {
    type: "scene";
    targetScene: SceneId;
    spawnPosition: Vec3;
  };
  modal: ModalContent;
};

export const hotspots: Hotspot[] = [
  {
    id: "circus",
    label: "Welcome Tent",
    scene: "town",
    position: townPosition("circus"),
    radius: 2.7,
    modal: {
      title: "Welcome to Town House",
      body: "A tiny interactive homepage world. Swap this panel for your intro, product story, or launch announcement.",
      actionLabel: "Say hello",
    },
  },
  {
    id: "fountain",
    label: "About",
    scene: "town",
    position: townPosition("fountain"),
    radius: 2.25,
    modal: {
      title: "About This World",
      body: "Welcome to JJ Worlds, you can do whatever thing u want!!!! ENJOY!!!!!! nah just boring world",
      actionLabel: "Read more",
    },
  },
  {
    id: "shop",
    label: "Collab Shop",
    scene: "town",
    position: townPosition("shop"),
    radius: 2.35,
    modal: {
      title: "Collaborations",
      body: "A cozy place to feature partners, services, sponsorships, or booking links. Future shop models should live under /public/models.",
      actionLabel: "Open shop",
    },
  },
  {
    id: "gallery",
    label: "Gallery",
    scene: "town",
    position: townPosition("gallery"),
    radius: 2.45,
    modal: {
      title: "Gallery",
      body: "Add a picture or short wording here. Saved gallery items will show up the next time you open this board in this browser.",
      actionLabel: "Save gallery item",
      variant: "gallery",
    },
  },
  {
    id: "tic-tac-toe",
    label: "Tic Tac Toe",
    scene: "town",
    position: townPosition("tic-tac-toe"),
    radius: 2.1,
    modal: {
      title: "Tic Tac Toe",
      body: "Play a quick test round. X starts first.",
      actionLabel: "Reset game",
      variant: "ticTacToe",
    },
  },
  {
    id: "sign",
    label: "Contact",
    scene: "town",
    position: townPosition("sign"),
    radius: 2.1,
    modal: {
      title: "Contact Hong Seng",
      body: "Any emergency things pls find hong seng ya",
      actionLabel: "Get in touch",
    },
  },
  {
    id: "house",
    label: "Home",
    scene: "town",
    position: townPosition("house"),
    radius: 4.35,
    markerHeight: 5.75,
    actionLabel: "Press E to enter",
    action: {
      type: "scene",
      targetScene: "room",
      spawnPosition: [0, 0, 1.8],
    },
    modal: {
      title: "Home",
      body: "Enter the house to visit the room.",
      actionLabel: "Enter",
    },
  },
  {
    id: "room-exit",
    label: "Door",
    scene: "room",
    position: roomExitPosition,
    radius: 1.35,
    markerHeight: 2.15,
    actionLabel: "Press E to leave",
    action: {
      type: "scene",
      targetScene: "town",
      spawnPosition: [-7.65, 0, -5.35],
    },
    modal: {
      title: "Door",
      body: "Leave the room and return to the town.",
      actionLabel: "Leave",
    },
  },
  {
    id: "room-photo-frame",
    label: "Photo Frame",
    scene: "room",
    position: [-0.55, 0, -2.18],
    radius: 1,
    markerHeight: 2.35,
    modal: {
      title: "Photo Frame",
      body: "Upload a photo for this frame. It will stay here in this browser.",
      actionLabel: "Save photo",
      variant: "photoFrame",
    },
  },
  {
    id: "room-wall-frame-left",
    label: "Wall Frame",
    scene: "room",
    position: [-0.92, 0, -2.2],
    radius: 0.95,
    markerHeight: 2.55,
    modal: {
      title: "Left Wall Frame",
      body: "Upload a picture for the left wall frame.",
      actionLabel: "Save picture",
      variant: "wallFrame",
    },
  },
  {
    id: "room-wall-frame-right",
    label: "Wall Frame",
    scene: "room",
    position: [-0.08, 0, -2.2],
    radius: 0.95,
    markerHeight: 2.55,
    modal: {
      title: "Right Wall Frame",
      body: "Upload a picture for the right wall frame.",
      actionLabel: "Save picture",
      variant: "wallFrame",
    },
  },
  {
    id: "room-computer",
    label: "Computer",
    scene: "room",
    position: [2.35, 0, -0.95],
    radius: 1.15,
    markerHeight: 1.95,
    modal: {
      title: "Computer",
      body: "Keep a small bookmark list for quick links.",
      actionLabel: "Add bookmark",
      variant: "computerBookmarks",
    },
  },
  {
    id: "room-whiteboard",
    label: "Whiteboard",
    scene: "room",
    position: [-2.74, 0, -1.35],
    radius: 1.25,
    markerHeight: 2.45,
    modal: {
      title: "Whiteboard",
      body: "Write a memo for later.",
      actionLabel: "Save memo",
      variant: "whiteboardMemo",
    },
  },
  {
    id: "room-bed",
    label: "Bed",
    scene: "room",
    position: [-2.15, 0, -0.55],
    radius: 1.3,
    markerHeight: 1.55,
    modal: {
      title: "Bed",
      body: "Take a short rest.",
      actionLabel: "Sleep",
      variant: "bedSleep",
    },
  },
  {
    id: "animal-cow",
    label: "Cow: Moo!",
    scene: "town",
    position: townPosition("animal-cow"),
    radius: 3.2,
    markerHeight: 3,
    modal: {
      title: "Cow",
      body: "Moo! This cow marks the animal corner. More animal behaviors can be added here later.",
      actionLabel: "Pet cow",
      variant: "animal",
    },
  },
  {
    id: "animal-sheep",
    label: "Sheep: Baa!",
    scene: "town",
    position: townPosition("animal-sheep"),
    radius: 3,
    markerHeight: 2.65,
    modal: {
      title: "Sheep",
      body: "Baa! A small sheep friend for the plaza farm area.",
      actionLabel: "Pet sheep",
      variant: "animal",
    },
  },
  {
    id: "animal-pig",
    label: "Pig: Oink!",
    scene: "town",
    position: townPosition("animal-pig"),
    radius: 3,
    markerHeight: 2.45,
    modal: {
      title: "Pig",
      body: "Oink! This pig is interactive now, so E opens this animal note.",
      actionLabel: "Pet pig",
      variant: "animal",
    },
  },
  {
    id: "animal-llama",
    label: "Llama: Hi!",
    scene: "town",
    position: townPosition("animal-llama"),
    radius: 3.4,
    markerHeight: 3.3,
    modal: {
      title: "Llama",
      body: "Hi! The llama stands a little taller so the bubble sits higher too.",
      actionLabel: "Pet llama",
      variant: "animal",
    },
  },
];

function townPosition(id: keyof typeof townHotspotPositions): Vec3 {
  return [...townHotspotPositions[id]];
}

export function getHotspotsForScene(scene: SceneId, overrides: AdminLayoutContent["overrides"] | TownLayoutPositionOverrides = {}) {
  return hotspots
    .filter((hotspot) => hotspot.scene === scene)
    .map((hotspot) => resolveHotspot(hotspot, overrides));
}

const ROOM_HOTSPOT_ASSETS: Partial<Record<string, { assetId: RoomEditableAssetId; markerOffset: number }>> = {
  "room-whiteboard": { assetId: "room-whiteboard", markerOffset: 0.73 },
  "room-wall-frame-left": { assetId: "room-wall-frame-left", markerOffset: 0.47 },
  "room-wall-frame-right": { assetId: "room-wall-frame-right", markerOffset: 0.47 },
  "room-photo-frame": { assetId: "room-photo-frame", markerOffset: 0.6 },
};

function resolveHotspot(
  hotspot: Hotspot,
  overrides: AdminLayoutContent["overrides"] | TownLayoutPositionOverrides
): Hotspot {
  const roomAsset = ROOM_HOTSPOT_ASSETS[hotspot.id];
  if (roomAsset) {
    const transform = getRoomLayoutTransform(roomAsset.assetId, overrides as AdminLayoutContent["overrides"]);
    return {
      ...hotspot,
      position: [transform.position[0], 0, transform.position[2]],
      markerHeight: transform.position[1] + roomAsset.markerOffset * transform.scale,
      radius: hotspot.radius * transform.scale,
    };
  }

  if (hotspot.scene !== "town") {
    return { ...hotspot, position: [...hotspot.position] };
  }

  const townItem = townLayoutItems.find((item) => item.hotspotId === hotspot.id);
  const position = townItem ? overrides[townItem.id]?.position : undefined;
  return { ...hotspot, position: position ? [...position] : [...hotspot.position] };
}
