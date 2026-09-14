import type { Vec3 } from "../types";
import type { TownAssetId } from "./assetRegistry";
import { AUTHORED_ADMIN_TRANSFORMS } from "./authoredAdminTransforms.ts";

export const townZones = [
  "entrance",
  "central_plaza",
  "main_tent",
  "market",
  "nature_camp",
  "village",
  "gallery",
  "shopping_street",
  "rail_station",
  "sky_park",
] as const;

export type TownZone = (typeof townZones)[number];

export type TownLayoutItem = {
  id: string;
  assetId: TownAssetId;
  zone: TownZone;
  position: Vec3;
  rotation: Vec3;
  scale: Vec3;
  hotspotId?: string;
  locked?: boolean;
  label?: string;
  wanderRadius?: number;
  metadata?: Record<string, unknown>;
};

export type TownVisitArea = {
  id: "printing_booth" | "camp";
  scene: "town";
  x: number;
  z: number;
  radius: number;
};

export type TownStickerLandmarkArea = {
  id: string;
  eventId: "fountain" | "welcome-tent" | "collab-shop" | "cozy-bench" | "town-lantern" | "pastel-windmill";
  position: Vec3;
  radius: number;
};

export type TownLayoutPositionOverrides = Partial<Record<string, { position: Vec3 }>>;

export const townPlayerSpawn: Vec3 = [0, 0, 4.2];
export const TOWN_OUTER_GROUND_RADIUS = 150;
export const TOWN_MOVEMENT_BOUNDS = { minX: -84, maxX: 64, minZ: -48, maxZ: 108 } as const;

export const townHotspotPositions = {
  circus: authoredPosition("main-welcome-tent", [0, 0, -10.2]),
  fountain: authoredPosition("plaza-fountain", [0, 0, 0]),
  shop: authoredPosition("market-collab-shop", [8.7, 0, 0.8]),
  gallery: authoredPosition("gallery-board", [2.85, 0, 5.35]),
  "tic-tac-toe": authoredPosition("gallery-game-board", [4.45, 0, 5.85]),
  sign: authoredPosition("contact-sign", [-2.85, 0, 6.1]),
  house: authoredPosition("village-house", [-8.9, 0, -7.7]),
  "animal-cow": [-34, 0.05, 24],
  "animal-sheep": [-30.5, 0.05, 26],
  "animal-pig": [-38.5, 0.05, 30],
  "animal-llama": [-42, 0.05, 27],
  "animal-chicken": [-34.5, 0.05, 32],
} as const satisfies Record<string, Vec3>;

export const townVisitAreas: TownVisitArea[] = [
  { id: "printing_booth", scene: "town", x: 8.4, z: -1.1, radius: 4.25 },
  { id: "camp", scene: "town", x: -21.6, z: 7.9, radius: 5.2 },
];

export function getTownVisitAreas(overrides: TownLayoutPositionOverrides = {}): TownVisitArea[] {
  const campPosition = overrides["camp-collection"]?.position;

  return townVisitAreas.map((area) =>
    area.id === "camp" && campPosition
      ? { ...area, x: campPosition[0], z: campPosition[2] }
      : area
  );
}

const stickerLandmarkDescriptors: Array<Omit<TownStickerLandmarkArea, "position"> & { objectId: string }> = [
  { id: "sticker-landmark-fountain", eventId: "fountain", objectId: "plaza-fountain", radius: 3.2 },
  { id: "sticker-landmark-welcome-tent", eventId: "welcome-tent", objectId: "main-welcome-tent", radius: 4.2 },
  { id: "sticker-landmark-collab-shop", eventId: "collab-shop", objectId: "market-collab-shop", radius: 3.4 },
  { id: "sticker-landmark-bench-west", eventId: "cozy-bench", objectId: "plaza-bench-west", radius: 2.2 },
  { id: "sticker-landmark-bench-east", eventId: "cozy-bench", objectId: "plaza-bench-east", radius: 2.2 },
  { id: "sticker-landmark-lantern-west", eventId: "town-lantern", objectId: "plaza-lantern-west", radius: 2.1 },
  { id: "sticker-landmark-lantern-east", eventId: "town-lantern", objectId: "plaza-lantern-east", radius: 2.1 },
  { id: "sticker-landmark-windmill", eventId: "pastel-windmill", objectId: "village-windmill", radius: 4 },
];

export function getTownStickerLandmarkAreas(overrides: TownLayoutPositionOverrides = {}): TownStickerLandmarkArea[] {
  return stickerLandmarkDescriptors.flatMap(({ objectId, ...descriptor }) => {
    const item = townLayoutItems.find((candidate) => candidate.id === objectId);
    if (!item) return [];
    return [{ ...descriptor, position: [...(overrides[objectId]?.position ?? item.position)] }];
  });
}

// Layout logic:
// - The z+ edge is the public entrance, kept open so the player does not spawn inside props.
// - The fountain anchors the center, with the tent directly beyond it to create a readable main axis.
// - Oversized camp and nature models live outside the town core so they read as a habitat backdrop, not plaza clutter.
export const townLayoutItems: TownLayoutItem[] = [
  item("entrance-arch-left", "lantern", "entrance", [-1.65, 0, 8.95], 0.15, [0.9, 0.9, 0.9]),
  item("entrance-arch-right", "lantern", "entrance", [1.65, 0, 8.95], -0.15, [0.9, 0.9, 0.9]),
  item("entrance-bench-left", "bench-short", "entrance", [-3.2, 0, 7.7], 0.35, [0.78, 0.78, 0.78]),
  item("entrance-bench-right", "bench-short", "entrance", [3.1, 0, 7.65], -0.32, [0.78, 0.78, 0.78]),
  item("contact-sign", "contact-sign", "entrance", townHotspotPositions.sign, -0.15, [1.2, 1.2, 1.2], "sign"),
  item("entrance-bubble-gate", "gate-bubbles", "entrance", [0, 0, 11.5], Math.PI, [0.95, 0.95, 0.95]),

  item("plaza-fountain", "fountain", "central_plaza", townHotspotPositions.fountain, -0.2, [1.25, 1.25, 1.25], "fountain", true),
  item("plaza-bench-west", "bench", "central_plaza", [-3.1, 0, 0.35], Math.PI / 2, [0.82, 0.82, 0.82]),
  item("plaza-bench-east", "bench", "central_plaza", [3.1, 0, -0.25], -Math.PI / 2, [0.82, 0.82, 0.82]),
  item("plaza-lantern-west", "lantern", "central_plaza", [-2.65, 0, -2.15], -0.45, [0.82, 0.82, 0.82]),
  item("plaza-lantern-east", "lantern", "central_plaza", [2.65, 0, 1.9], 0.45, [0.82, 0.82, 0.82]),

  item("main-welcome-tent", "town-hall", "main_tent", townHotspotPositions.circus, Math.PI, [0.9, 0.9, 0.9], "circus", true),
  item("tent-banner-left", "lantern", "main_tent", [-2.9, 0, -8.25], 0.3, [0.85, 0.85, 0.85]),
  item("tent-banner-right", "lantern", "main_tent", [2.9, 0, -8.25], -0.3, [0.85, 0.85, 0.85]),

  item("market-collab-shop", "collab-shop", "market", townHotspotPositions.shop, 2.75, [1.65, 1.65, 1.65], "shop", true),
  item("market-stalls-large", "market-stalls", "market", [9.45, 0, -3.4], 2.65, [1.2, 1.2, 1.2]),
  item("market-stall-red", "stall-red", "market", [6.25, 0, -3.05], 2.45, [1.48, 1.48, 1.48]),
  item("market-stall-green", "stall-green", "market", [7.85, 0, -4.55], 2.72, [1.43, 1.43, 1.43]),
  item("market-stall-basic", "stall-basic", "market", [10.65, 0, -0.6], -2.55, [1.42, 1.42, 1.42]),
  item("market-print-table", "stall-bench", "market", [7.9, 0, 2.95], -0.75, [1.22, 1.22, 1.22]),
  item("market-cart", "cart", "market", [11.65, 0, 2.2], -0.35, [1.02, 1.02, 1.02]),
  item("market-crate-rock-a", "rock-small", "market", [5.55, 0, 2.15], 0.15, [0.72, 0.72, 0.72]),
  item("market-lantern", "lantern", "market", [6.2, 0, 4.2], -0.25, [0.85, 0.85, 0.85]),

  item("camp-collection", "camping", "nature_camp", [-38.505, -0.83, 7.137], -4.275917041045948, [2.4225, 2.4225, 2.4225]),
  item("camp-fire", "campfire", "nature_camp", [-20.15, 0, 9.65], -0.35, [0.84, 0.84, 0.84]),
  // The source nature model is much wider than it appears. Keep its larger lowered forest behind the open barn paddock.
  item("camp-nature-island", "nature", "nature_camp", [-39.7, -7.815, 49], (191.941 * Math.PI) / 180, [11.2, 11.2, 11.2]),
  item("camp-barn", "farm-building", "nature_camp", [-35.9, 0.1, 35.5], (478.949 * Math.PI) / 180, [0.0078, 0.0078, 0.0078]),
  // The barn is the habitat landmark; animals live and roam through the larger meadow and forest around it.
  item("camp-cow", "cow", "nature_camp", townHotspotPositions["animal-cow"], 0, [1.18, 1.18, 1.18], "animal-cow", false, 10),
  item("camp-sheep", "sheep", "nature_camp", townHotspotPositions["animal-sheep"], 0, [1.02, 1.02, 1.02], "animal-sheep", false, 10),
  item("camp-pig", "pig", "nature_camp", townHotspotPositions["animal-pig"], 0, [0.92, 0.92, 0.92], "animal-pig", false, 11),
  item("camp-llama", "llama", "nature_camp", townHotspotPositions["animal-llama"], 0, [1.08, 1.08, 1.08], "animal-llama", false, 12),
  item("camp-chicken", "chicken", "nature_camp", townHotspotPositions["animal-chicken"], 0, [1.15, 1.15, 1.15], "animal-chicken", false, 10),
  item("camp-rock-small", "rock-small", "nature_camp", [-19.25, 0, 6.1], 0.2, [0.85, 0.85, 0.85]),
  item("camp-rock-wide", "rock-wide", "nature_camp", [-30.4, 0, 11.6], -0.35, [0.95, 0.95, 0.95]),
  item("camp-hidden-star-a", "hidden-star", "nature_camp", [-31.9, 0.8, 19.85], 0.4, [0.78, 0.78, 0.78]),
  item("camp-hidden-star-b", "hidden-star", "nature_camp", [-37.4, 0.8, 28.2], -0.2, [0.78, 0.78, 0.78]),
  item("camp-hidden-star-c", "hidden-star", "nature_camp", [-42, 0.8, 36.2], 0.65, [0.78, 0.78, 0.78]),

  item("village-house", "house", "village", townHotspotPositions.house, 0.58, [4.15, 4.15, 4.15], "house", true),
  item("village-windmill", "windmill", "village", [-13.7, 0, -10.2], 1.2, [1.25, 1.25, 1.25]),
  item("village-watermill", "watermill", "village", [-14.8, 0, -5.15], -0.88, [1.75, 1.75, 1.75]),
  item("village-fence-a", "fence", "village", [-5.35, 0, -11.35], 0.08, [1, 1, 1]),
  item("village-fence-b", "fence", "village", [-6.65, 0, -11.55], 0.08, [1, 1, 1]),
  item("village-fence-gate", "fence-gate", "village", [-8.05, 0, -11.7], 0.08, [0.95, 0.95, 0.95]),
  item("village-fence-curved", "fence-curved", "village", [-10.65, 0, -11.25], -0.65, [0.95, 0.95, 0.95]),
  item("village-hedge", "hedge", "village", [-6.25, 0, -9.55], 0.2, [1.05, 1.05, 1.05]),

  item("gallery-board", "info-board", "gallery", townHotspotPositions.gallery, Math.PI, [1.12, 1.12, 1.12], "gallery", true),
  item("gallery-game-board", "info-board", "gallery", townHotspotPositions["tic-tac-toe"], -2.55, [1.02, 1.02, 1.02], "tic-tac-toe"),
  item("gallery-bench", "bench-short", "gallery", [3.65, 0, 4.15], -0.5, [0.78, 0.78, 0.78]),

  ...shoppingStreetItems(),
  ...railStationItems(),
  item("sky-balloon-blue", "hot-air-balloon-blue", "sky_park", [-12, 14, 22], 0.25, [0.9, 0.9, 0.9]),
  item("sky-balloon-red", "hot-air-balloon-red", "sky_park", [8, 16, 36], -0.3, [0.9, 0.9, 0.9]),

  ...treeItems(),
  ...grassItems(),
];

// Coins, hidden stars, and roaming animals are runtime gameplay actors. Every other town asset can be safely adjusted by the local admin editor.
export const townEditableAssetIds = townLayoutItems
  .filter((item) => item.assetId !== "hidden-star" && !isRoamingAnimalAsset(item.assetId))
  .map((item) => item.id);

export type TownEditableAssetId = (typeof townEditableAssetIds)[number];

export const townEditableAssets = townEditableAssetIds.map((id) => {
  const item = townLayoutItems.find((candidate) => candidate.id === id);
  if (!item) {
    throw new Error(`Missing editable town item: ${id}`);
  }

  return { id, label: formatTownAssetLabel(id) };
});

function item(
  id: string,
  assetId: TownAssetId,
  zone: TownZone,
  position: readonly [number, number, number],
  rotationY: number,
  scale: Vec3,
  hotspotId?: string,
  locked = false,
  wanderRadius?: number
): TownLayoutItem {
  const authored = AUTHORED_ADMIN_TRANSFORMS[id];
  return {
    id,
    assetId,
    zone,
    position: authored ? [...authored.position] : [...position],
    rotation: [0, authored?.rotationY ?? rotationY, 0],
    scale: authored ? (scale.map((value) => value * authored.scaleMultiplier) as Vec3) : scale,
    hotspotId,
    locked,
    wanderRadius,
    ...(authored?.gameplayCollider ? { metadata: { gameplayCollider: authored.gameplayCollider } } : {}),
  };
}

function authoredPosition(id: keyof typeof AUTHORED_ADMIN_TRANSFORMS, fallback: Vec3): Vec3 {
  return [...(AUTHORED_ADMIN_TRANSFORMS[id]?.position ?? fallback)];
}

function isRoamingAnimalAsset(assetId: TownAssetId) {
  return assetId === "cow" || assetId === "sheep" || assetId === "pig" || assetId === "llama" || assetId === "chicken";
}

function formatTownAssetLabel(id: string) {
  const normalizedId = id === "rail-train"
    ? "train"
    : id.replace(/^rail-/, "train-").replace(/^(street|sky)-/, "");

  return normalizedId
    .replace(/^(entrance|plaza|tent|market|camp|village|gallery|town)-/, "")
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function treeItems(): TownLayoutItem[] {
  const trees = [
    [-35.3, 0, 14.1, 1.06, 0.2, "nature_camp"],
    [-40.2, 0, 23.4, 1.12, -0.35, "nature_camp"],
    [-33.8, 0, 23.1, 0.96, 0.4, "nature_camp"],
    [-29.7, 0, 19.2, 0.92, -0.22, "nature_camp"],
    [-42.4, 0, 17.1, 1.0, 0.1, "nature_camp"],
    [-16.4, 0, -9.8, 0.82, -0.18, "village"],
    [-11.7, 0, -12.7, 0.95, 0.28, "village"],
    [-4.55, 0, -10.95, 0.86, -0.1, "village"],
    [12.8, 0, -5.6, 0.88, 0.24, "market"],
    [13.45, 0, 4.65, 0.82, -0.3, "market"],
    [5.35, 0, 8.55, 0.8, 0.18, "gallery"],
    [-4.7, 0, 7.95, 0.78, -0.25, "entrance"],
  ] as const;

  return trees.map(([x, y, z, scale, rotationY, zone], index) =>
    item(`town-tree-${index}`, "tree", zone, [x, y, z], rotationY, [scale, scale, scale])
  );
}

function grassItems(): TownLayoutItem[] {
  const tufts = [
    [-3.8, 0, 2.6, 0.42],
    [-2.2, 0, 3.6, 0.34],
    [2.5, 0, 2.75, 0.38],
    [4.1, 0, 3.55, 0.42],
    [6.25, 0, -5.7, 0.34],
    [11.4, 0, -2.2, 0.36],
    [-20.6, 0, 7.25, 0.44],
    [-32.7, 0, 15.4, 0.4],
    [-36.4, 0, 20.35, 0.38],
    [-5.6, 0, -6.75, 0.38],
    [-10.8, 0, -5.05, 0.34],
    [2.1, 0, -8.2, 0.36],
    [-2.5, 0, -8.4, 0.32],
    [3.3, 0, 6.95, 0.36],
  ] as const;

  return tufts.map(([x, y, z, scale], index) =>
    item(`grass-tuft-${index}`, "grass-tuft", index % 2 === 0 ? "central_plaza" : "nature_camp", [x, y, z], index * 0.7, [
      scale,
      scale,
      scale,
    ])
  );
}

function shoppingStreetItems(): TownLayoutItem[] {
  const items: TownLayoutItem[] = [
    item("street-crossing", "stone-path-cross", "shopping_street", [20.25, 0, 5], 0, [1, 1, 1]),
    item("street-coffee-shop", "coffee-shop", "shopping_street", [14.5, 0, 10], Math.PI / 2, [1, 1, 1], "service-coffee"),
    item("street-gardening-shop", "gardening-shop", "shopping_street", [26.5, 0, 10], -Math.PI / 2, [1, 1, 1], "service-garden"),
    item("street-misc-shop", "misc-shop", "shopping_street", [14.5, 0, 20], Math.PI / 2, [1, 1, 1], "service-lost-found"),
    item("street-music-guitar-1", "music-shop-guitar-1", "shopping_street", [28.65, 0, 16.55], 0, [1.5, 1.5, 1.5]),
    item("street-music-guitar-2", "music-shop-guitar-2", "shopping_street", [28.65, 0, 20.25], 0, [1.5, 1.5, 1.5]),
    item("street-music-piano", "music-shop-piano", "shopping_street", [26.1, 0, 14.5], Math.PI / 2, [1.15, 1.15, 1.15]),
    {
      ...item("street-kiosk-a", "custom-model", "shopping_street", [26.5, 0, 19], -Math.PI / 2, [0.85, 0.85, 0.85], "service-kiosk-news"),
      metadata: {
        buildCost: 0,
        customAssetName: "Police Station 1 Light",
        modelUrl: "/models/custom/new/PoliceStation_1Light.glb",
      },
    },
    item("street-hospital", "hospital", "shopping_street", [14.5, 0, 31], Math.PI / 2, [0.92, 0.92, 0.92], "service-clinic"),
    item("street-hotel", "hotel", "shopping_street", [26.5, 0, 30], -Math.PI / 2, [0.92, 0.92, 0.92], "service-hotel"),
    item("street-kiosk-b", "kiosk-shop", "shopping_street", [14.5, 0, 39], Math.PI / 2, [0.82, 0.82, 0.82], "service-kiosk-snack"),
    item("street-kiosk-c", "kiosk-shop", "shopping_street", [26.5, 0, 39], -Math.PI / 2, [0.82, 0.82, 0.82], "service-kiosk-postcard"),
    item("street-ice-cream-cart", "ice-cream-cart", "shopping_street", [19, 0, 15.5], 0.25, [1, 1, 1]),
    item("street-umbrella-purple", "umbrella-purple", "shopping_street", [18.2, 0, 24], 0.2, [1, 1, 1]),
    item("street-umbrella-yellow", "umbrella-yellow", "shopping_street", [22.2, 0, 24], -0.25, [1, 1, 1]),
    item("street-bunny-balloon", "bunny-balloon", "shopping_street", [22.6, 0, 33], 0.15, [1, 1, 1]),
    item("street-light-chain-a", "light-chain", "shopping_street", [20.25, 4.1, 14], 0, [1.7, 1.7, 1.7]),
    item("street-light-chain-b", "light-chain", "shopping_street", [20.25, 4.1, 25], 0, [1.7, 1.7, 1.7]),
    item("street-light-chain-c", "light-chain", "shopping_street", [20.25, 4.1, 36], 0, [1.7, 1.7, 1.7]),
  ];

  for (let index = 0; index < 7; index += 1) {
    items.push(item(`street-stone-${index}`, "stone-long", "shopping_street", [20.25, 0, 9.5 + index * 4.8], Math.PI / 2, [3, 1, 3]));
  }

  return items;
}

function railStationItems(): TownLayoutItem[] {
  const items: TownLayoutItem[] = [
    item("rail-tunnel", "railway-tunnel", "rail_station", [20.25, 0, 69], 0, [0.75, 0.75, 0.75]),
    item("rail-train", "train", "rail_station", [20.25, 0, 55], 0, [0.72, 0.72, 0.72]),
    item("rail-station-floor", "train-station-floor", "rail_station", [27, 0, 51], 0, [1.2, 1.2, 1.2]),
    item("rail-station", "train-station", "rail_station", [27, 0.55, 51], 0, [1.1, 1.1, 1.1], "service-train"),
    item("rail-barrier-west", "train-barrier", "rail_station", [15.5, 0, 41], 0, [0.75, 0.75, 0.75]),
    item("rail-barrier-east", "train-barrier", "rail_station", [25, 0, 41], Math.PI, [0.75, 0.75, 0.75]),
  ];

  for (let index = 0; index < 4; index += 1) {
    items.push(item(`rail-track-${index}`, "railway", "rail_station", [20.25, 0, 44 + index * 6], 0, [1, 1, 1]));
  }

  return items;
}
