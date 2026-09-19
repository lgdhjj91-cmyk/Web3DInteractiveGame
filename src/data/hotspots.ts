import { useTownProgressStore } from '../game/townProgressStore.ts';
import { useStickerPlacementStore } from '../game/stickerPlacementStore.ts';
import { getWelcomeReadiness } from '../game/welcomeProject.ts';
import type { ModalContent, Vec3 } from "../types";
import type { SceneId } from "../store/gameStore";
import type { AdminLayoutContent } from "../store/adminLayoutStore";
import { getRoomLayoutTransform, roomExitPosition, type RoomEditableAssetId } from "./roomLayout.ts";
import { townHotspotPositions, townLayoutItems, type TownLayoutPositionOverrides } from "./townLayout.ts";
import type { DefaultBuildObject } from "./defaultBuildLayout.ts";
import type { TownServiceId } from "./townServices.ts";
import {
  interiorNpcLayoutItems,
  resolveInteriorNpcLayout,
  type InteriorNpcLayoutId,
  type InteriorNpcTransform,
} from "./interiorNpcLayout.ts";
import {
  interiorExitLayoutItems,
  resolveInteriorExitLayout,
  type InteriorExitLayoutId,
  type InteriorExitTransform,
} from "./interiorExitLayout.ts";

export type Hotspot = {
  id: string;
  label: string;
  scene: SceneId;
  position: Vec3;
  radius: number;
  verticalRadius?: number;
  markerHeight?: number;
  actionLabel?: string;
  modalOnly?: boolean;
  hideCircle?: boolean;
  serviceId?: TownServiceId;
  action?: {
    type: "scene";
    targetScene: SceneId;
    spawnPosition: Vec3;
  };
  modal: ModalContent;
};

export const hotspots: Hotspot[] = [
  {
    id: "tent-entrance",
    label: "Enter Main Town Room",
    scene: "town",
    position: [0, 0, -7.7],
    radius: 2.25,
    markerHeight: 1.9,
    actionLabel: "Press E to enter",
    action: { type: "scene", targetScene: "tentRoom", spawnPosition: [0, 0, 5.5] },
    modal: { title: "Main Town Room", body: "Enter the town's main meeting room.", actionLabel: "Enter" },
  },
  {
    id: "camp-entrance",
    label: "Visit Camp",
    scene: "town",
    position: [-38.5, 0, 7.1],
    radius: 3.4,
    markerHeight: 2.2,
    actionLabel: "Press E to enter",
    action: { type: "scene", targetScene: "campArea", spawnPosition: [0, 0, 3.3] },
    modal: { title: "Camp Area", body: "Enter the cozy camp mini area.", actionLabel: "Enter" },
  },
  {
    id: "town-mailbox",
    label: "Daily Mail",
    scene: "town",
    position: [-3.9, 0, 6.1],
    radius: 1.65,
    markerHeight: 1.65,
    modal: { title: "Daily Mail", body: "A fresh note is waiting for you.", variant: "dailyMail" },
  },
  {
    id: "town-notice-board",
    label: "Notice Board",
    scene: "town",
    position: [5.4, 0, 6.1],
    radius: 1.8,
    markerHeight: 2.1,
    modal: { title: "Today's Notice", body: "A small thought for today.", variant: "dailyQuote" },
  },
  {
    id: "sticker-album",
    label: "Sticker Album",
    scene: "town",
    position: [0, -99, 0],
    radius: 0,
    modalOnly: true,
    modal: { title: "Sticker Album", body: "Every little find has a page here.", variant: "stickerAlbum" },
  },
  {
    id: "balloon-flight",
    label: "Fly Sky Courier",
    scene: "town",
    position: [30.565, 3.8, -17.914],
    radius: 2.4,
    verticalRadius: 1.35,
    markerHeight: 1.35,
    modal: {
      title: "Sky Courier",
      body: "Heat the balloon, pass the cloud gates, and collect coins on the way to the finish.",
      variant: "skyCourier",
    },
  },
  {
    id: "tent-exit",
    label: "Main Town Door",
    scene: "tentRoom",
    position: [0, 0, 6.55],
    radius: 1.35,
    markerHeight: 1.8,
    actionLabel: "Press E to leave",
    action: { type: "scene", targetScene: "town", spawnPosition: [0, 0, -6.7] },
    modal: { title: "Leave Main Town Room", body: "Return to the plaza.", actionLabel: "Leave" },
  },
  {
    id: "main-town-police",
    label: "Talk to Police",
    scene: "tentRoom",
    position: [2.06, 0.48, -5.74],
    radius: 1.55,
    markerHeight: 2.2,
    serviceId: "town-safety",
    modal: { title: "Town Safety Desk", body: "Help keep the town safe and welcoming.", variant: "townService" },
  },
  {
    id: "main-town-business-man",
    label: "Talk to Business Man",
    scene: "tentRoom",
    position: [-1, 0.4, 5],
    radius: 1.55,
    markerHeight: 2.2,
    serviceId: "business-advice",
    modal: { title: "Town Business Desk", body: "Practice budgeting and thoughtful customer service.", variant: "townService" },
  },
  {
    id: "camp-exit",
    label: "Camp Trail",
    scene: "campArea",
    position: [0, 0, 5.15],
    radius: 1.5,
    markerHeight: 1.6,
    actionLabel: "Press E to leave",
    action: { type: "scene", targetScene: "town", spawnPosition: [-34.8, 0, 7.3] },
    modal: { title: "Leave Camp", body: "Return to the outside trail.", actionLabel: "Leave" },
  },
  {
    id: "circus",
    label: "Town Helper Passport",
    scene: "town",
    position: [4.98, 0, -6.884],
    radius: 2.5,
    markerHeight: 2.2,
    hideCircle: true,
    actionLabel: "Press E to interact",
    modal: {
      title: "Town Helper Passport",
      body: "Mayor Maple keeps every service stamp and achievement safe here.",
      variant: "townPassport",
    },
  },
  {
    id: "service-coffee",
    label: "Enter Sunbeam Coffee",
    scene: "town",
    position: townServicePosition("service-coffee"),
    radius: 4.4,
    markerHeight: 4.4,
    actionLabel: "Press E to enter",
    action: { type: "scene", targetScene: "coffeeShop", spawnPosition: [-0.7, 0, 2.6] },
    modal: { title: "Sunbeam Coffee", body: "Help Mina prepare today's cozy order.", variant: "townService" },
  },
  {
    id: "service-garden",
    label: "Enter Fern & Sprout",
    scene: "town",
    position: townServicePosition("service-garden"),
    radius: 4,
    markerHeight: 4,
    actionLabel: "Press E to enter",
    action: { type: "scene", targetScene: "flowerShop", spawnPosition: [0, 0, 2.6] },
    modal: { title: "Fern & Sprout", body: "Read a plant's clues and choose the kindest care.", variant: "townService" },
  },
  {
    id: "coffee-shop-exit",
    label: "Coffee Shop Door",
    scene: "coffeeShop",
    position: [0, 0, 3.15],
    radius: 1.25,
    markerHeight: 1.8,
    actionLabel: "Press E to leave",
    action: { type: "scene", targetScene: "town", spawnPosition: [29.2, 0, 8.8] },
    modal: { title: "Leave Sunbeam Coffee", body: "Return to the shopping street." },
  },
  {
    id: "coffee-shop-chef",
    label: "Talk to Chef",
    scene: "coffeeShop",
    position: [-1.5, 0.2, -1],
    radius: 1.35,
    markerHeight: 2.05,
    serviceId: "coffee",
    modal: { title: "Sunbeam Coffee", body: "Help prepare today's cozy order.", variant: "townService" },
  },
  {
    id: "flower-shop-exit",
    label: "Flower Shop Door",
    scene: "flowerShop",
    position: [0, 0, 3.15],
    radius: 1.25,
    markerHeight: 1.8,
    actionLabel: "Press E to leave",
    action: { type: "scene", targetScene: "town", spawnPosition: [34.3, 0, 10.2] },
    modal: { title: "Leave Fern & Sprout", body: "Return to the shopping street." },
  },
  {
    id: "flower-shop-farmer",
    label: "Talk to Farmer",
    scene: "flowerShop",
    position: [-0.5, 0.2, -1.35],
    radius: 1.35,
    markerHeight: 2.05,
    serviceId: "garden",
    modal: { title: "Fern & Sprout", body: "Read a plant's clues and choose the kindest care.", variant: "townService" },
  },
  {
    id: "service-lost-found",
    label: "Enter Melody Music Shop",
    scene: "town",
    position: townServicePosition("service-lost-found"),
    radius: 4.2,
    markerHeight: 4.4,
    actionLabel: "Press E to enter",
    action: { type: "scene", targetScene: "musicShop", spawnPosition: [0, 0, 2.6] },
    modal: { title: "Melody Music Shop", body: "Help Streamer match instruments, notes, and rhythms.", variant: "townService" },
  },
  {
    id: "music-shop-exit",
    label: "Music Shop Door",
    scene: "musicShop",
    position: [1.7, 0.2, -3.5],
    radius: 1.25,
    markerHeight: 1.8,
    actionLabel: "Press E to leave",
    action: { type: "scene", targetScene: "town", spawnPosition: [29.2, 0, 18.4] },
    modal: { title: "Leave Melody Music Shop", body: "Return to the shopping street." },
  },
  {
    id: "music-shop-streamer",
    label: "Talk to Streamer",
    scene: "musicShop",
    position: [1, 0.2, -0.5],
    radius: 1.35,
    markerHeight: 2.05,
    serviceId: "lost-found",
    modal: { title: "Melody Music Shop", body: "Help match instruments, notes, and rhythms.", variant: "townService" },
  },
  {
    id: "service-kiosk-news",
    label: "Nori's News Nook",
    scene: "town",
    position: townServicePosition("service-kiosk-news"),
    radius: 3.3,
    markerHeight: 3.5,
    modal: { title: "Nori's News Nook", body: "Help make today's town notice clear and useful.", variant: "townService" },
  },
  {
    id: "service-clinic",
    label: "Sunny Day Clinic",
    scene: "town",
    position: townServicePosition("service-clinic"),
    radius: 4.8,
    markerHeight: 5.1,
    modal: { title: "Sunny Day Clinic", body: "Help Dr. Sunny prepare a sensible everyday care kit.", variant: "townService" },
  },
  {
    id: "service-hotel",
    label: "Moonbeam Hotel",
    scene: "town",
    position: townServicePosition("service-hotel"),
    radius: 4.8,
    markerHeight: 5.4,
    modal: { title: "Moonbeam Hotel", body: "Choose a thoughtful welcome for today's guest.", variant: "townService" },
  },
  {
    id: "service-kiosk-snack",
    label: "Taro's Travel Treats",
    scene: "town",
    position: townServicePosition("service-kiosk-snack"),
    radius: 3.3,
    markerHeight: 3.5,
    modal: { title: "Taro's Travel Treats", body: "Pack the right small snack for a traveler.", variant: "townService" },
  },
  {
    id: "service-kiosk-postcard",
    label: "Suki's Postcards",
    scene: "town",
    position: townServicePosition("service-kiosk-postcard"),
    radius: 3.3,
    markerHeight: 3.5,
    modal: { title: "Suki's Postcards", body: "Match a visitor's memory to a town landmark.", variant: "townService" },
  },
  {
    id: "service-train",
    label: "Relax Town Station",
    scene: "town",
    position: townServicePosition("service-train"),
    radius: 5.2,
    markerHeight: 5.1,
    modal: { title: "Relax Town Station", body: "Help Conductor Jun check a route and platform.", variant: "townService" },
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
      title: "Welcome to JJ Town",
      body: "Relax and Calm, no worry and be happy",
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
      spawnPosition: [-24.5, 0, -9.5],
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
  {
    id: "animal-chicken",
    label: "Chicken: Cluck!",
    scene: "town",
    position: townPosition("animal-chicken"),
    radius: 3,
    markerHeight: 2.1,
    modal: {
      title: "Clover",
      body: "Cluck! Clover keeps an eye on the barn meadow.",
      actionLabel: "Pet Clover",
      variant: "animal",
    },
  },
  {
    id: "red-house-door",
    label: "Red House",
    scene: "town",
    position: [19.938, 0, 34.155],
    radius: 3.0,
    markerHeight: 2.6,
    modal: {
      title: "Red House (Pink)",
      body: "A warm red door. Knock and invite the family to the street concert.",
      variant: "concertVisit",
    },
  },
  {
    id: "blue-house-door",
    label: "Blue House",
    scene: "town",
    position: [19.991, 0, 29.45],
    radius: 3.0,
    markerHeight: 2.6,
    modal: {
      title: "Blue House",
      body: "A cheerful blue door. Knock and invite the family to the street concert.",
      variant: "concertVisit",
    },
  },
  {
    id: "yellow-house-door",
    label: "Yellow House",
    scene: "town",
    position: [19.692, 0, 38.867],
    radius: 3.0,
    markerHeight: 2.6,
    modal: {
      title: "Yellow House",
      body: "A sunny yellow door. Knock and invite the family to the street concert.",
      variant: "concertVisit",
    },
  },
];

function townPosition(id: keyof typeof townHotspotPositions): Vec3 {
  return [...townHotspotPositions[id]];
}

function townServicePosition(hotspotId: string): Vec3 {
  const item = townLayoutItems.find((candidate) => candidate.hotspotId === hotspotId);
  return item ? [...item.position] : [0, 0, 0];
}

export function getHotspotsForScene(
  scene: SceneId,
  overrides: AdminLayoutContent["overrides"] | TownLayoutPositionOverrides = {},
  sceneObjects: readonly DefaultBuildObject[] = [],
) {
  const pianos: Hotspot[] = sceneObjects.filter(object => (object.scene ?? "town") === scene && (object.assetId === "music-shop-piano" || (object.assetId === "custom-model" && /piano/i.test(String(object.metadata.modelUrl))))).map(object => ({
    id: `piano:${object.id}`, label: "Play Piano", scene, position: [...object.position], radius: 2.8, markerHeight: 1.7,
    actionLabel: "Press E to play piano", modal: { title: "Piano Playground", body: "Make a little music.", variant: "piano" },
  }));
  if (scene === "musicShop") pianos.push({ id: "piano:music-shop", label: "Play Piano", scene, position: [-0.45, 0, 1.7], radius: 2.4, markerHeight: 1.7, actionLabel: "Press E to play piano", modal: { title: "Piano Playground", body: "Make a little music.", variant: "piano" } });
  if (scene === "town") {
    const piano = townLayoutItems.find(item => item.id === "street-music-piano")!;
    pianos.push({ id: "piano:street", label: "Play Piano", scene, position: [...(overrides[piano.id]?.position ?? piano.position)], radius: 2.8, markerHeight: 1.7, actionLabel: "Press E to play piano", modal: { title: "Piano Playground", body: "Make a little music.", variant: "piano" } });
  }
  const progress = useTownProgressStore.getState();
  const visiting = progress.gatherings.welcome && getWelcomeReadiness(progress.welcome, sceneObjects, useStickerPlacementStore.getState().placements).ready;
  return [...pianos, ...hotspots
    .filter((hotspot) => hotspot.scene === scene && !(visiting && ['main-town-business-man', 'main-town-police'].includes(hotspot.id)))
    .map((hotspot) => resolveHotspot(hotspot, overrides, sceneObjects))];
}

const ROOM_HOTSPOT_ASSETS: Partial<Record<string, { assetId: RoomEditableAssetId; markerOffset: number }>> = {
  "room-whiteboard": { assetId: "room-whiteboard", markerOffset: 0.73 },
  "room-wall-frame-left": { assetId: "room-wall-frame-left", markerOffset: 0.47 },
  "room-wall-frame-right": { assetId: "room-wall-frame-right", markerOffset: 0.47 },
  "room-photo-frame": { assetId: "room-photo-frame", markerOffset: 0.6 },
};

function resolveHotspot(
  hotspot: Hotspot,
  overrides: AdminLayoutContent["overrides"] | TownLayoutPositionOverrides,
  sceneObjects: readonly DefaultBuildObject[],
): Hotspot {
  if (hotspot.id === "balloon-flight") {
    const balloon = sceneObjects.find((object) => (object.scene ?? "town") === "town" && object.assetId === "hot-air-balloon-blue");
    if (balloon) {
      const offsetZ = 1.3;
      return {
        ...hotspot,
        position: [
          balloon.position[0] + Math.sin(balloon.rotation[1]) * offsetZ,
          balloon.position[1] + 1.4,
          balloon.position[2] + Math.cos(balloon.rotation[1]) * offsetZ,
        ],
      };
    }
  }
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

  const npcAsset = interiorNpcLayoutItems.find((item) => item.hotspotId === hotspot.id);
  if (npcAsset) {
    const npc = resolveInteriorNpcLayout(
      npcAsset.id,
      overrides as Partial<Record<InteriorNpcLayoutId, InteriorNpcTransform>>,
    );
    return {
      ...hotspot,
      position: [...npc.position],
      markerHeight: npc.position[1] + (hotspot.markerHeight ?? 0) * npc.scaleMultiplier,
      radius: hotspot.radius * npc.scaleMultiplier,
    };
  }

  const exitAsset = interiorExitLayoutItems.find((item) => item.id === hotspot.id);
  if (exitAsset) {
    const exit = resolveInteriorExitLayout(
      exitAsset.id,
      overrides as Partial<Record<InteriorExitLayoutId, InteriorExitTransform>>,
    );
    return {
      ...hotspot,
      position: [...exit.position],
      markerHeight: exit.position[1] + (hotspot.markerHeight ?? 0) * exit.scaleMultiplier,
      radius: hotspot.radius * exit.scaleMultiplier,
    };
  }

  if (hotspot.scene !== "town") {
    return { ...hotspot, position: [...hotspot.position] };
  }

  if (hotspot.id === "red-house-door") {
    const pinkHouse = sceneObjects.find(obj => (obj.scene ?? "town") === "town" && (obj.label === "House 1Room Pink" || obj.metadata?.customAssetName === "House 1Room Pink"));
    if (pinkHouse) return { ...hotspot, position: [...pinkHouse.position] };
  }
  if (hotspot.id === "blue-house-door") {
    const blueHouse = sceneObjects.find(obj => (obj.scene ?? "town") === "town" && (obj.label === "House 1Room Blue" || obj.metadata?.customAssetName === "House 1Room Blue"));
    if (blueHouse) return { ...hotspot, position: [...blueHouse.position] };
  }
  if (hotspot.id === "yellow-house-door") {
    const yellowHouse = sceneObjects.find(obj => (obj.scene ?? "town") === "town" && (obj.label === "House 1Room Yellow" || obj.metadata?.customAssetName === "House 1Room Yellow"));
    if (yellowHouse) return { ...hotspot, position: [...yellowHouse.position] };
  }

  const townItem = townLayoutItems.find((item) => item.hotspotId === hotspot.id);
  const position = townItem ? overrides[townItem.id]?.position : undefined;
  if (hotspot.id === "circus") {
    const signboard = sceneObjects.find(obj => (obj.scene ?? "town") === "town" && (obj.id === "town-hall-passport-signboard" || (obj.assetId === "signboard" && Math.hypot(obj.position[0] - 4.98, obj.position[2] - (-6.884)) < 2)));
    const targetPosition = signboard ? signboard.position : [4.98, 0, -6.884];
    return {
      ...hotspot,
      position: [targetPosition[0], targetPosition[1], targetPosition[2]],
      markerHeight: 2.2,
      hideCircle: true,
    };
  }
  return { ...hotspot, position: position ? [...position] : [...hotspot.position] };
}

export function isPositionWithinHotspot(hotspot: Hotspot | undefined, position: readonly [number, number, number]) {
  if (!hotspot) return false;
  const horizontalDistance = Math.hypot(hotspot.position[0] - position[0], hotspot.position[2] - position[2]);
  const verticalDistance = Math.abs(hotspot.position[1] - position[1]);
  const reach = hotspot.scene === "room" && !hotspot.action ? Math.max(5, hotspot.radius) : hotspot.radius;
  return horizontalDistance <= reach && (hotspot.verticalRadius === undefined || verticalDistance <= hotspot.verticalRadius);
}
