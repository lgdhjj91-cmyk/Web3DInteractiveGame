import type { Vec3 } from "../types";

export type TownAssetId =
  | "tent"
  | "fountain"
  | "collab-shop"
  | "tree"
  | "info-board"
  | "camping"
  | "campfire"
  | "house"
  | "nature"
  | "town-center"
  | "wooden-deer"
  | "market-stalls"
  | "windmill"
  | "watermill"
  | "farm-building"
  | "stall-basic"
  | "stall-red"
  | "stall-green"
  | "stall-bench"
  | "cow"
  | "sheep"
  | "pig"
  | "llama"
  | "gallery"
  | "signboard"
  | "display-frame"
  | "craft-table"
  | "shop-booth"
  | "bench"
  | "bench-short"
  | "cart"
  | "fence"
  | "fence-gate"
  | "fence-curved"
  | "lantern"
  | "rock-small"
  | "rock-wide"
  | "hedge"
  | "road"
  | "road-bend"
  | "floor-stone"
  | "path-stone"
  | "grass-tuft"
  | "contact-sign"
  | "hidden-star"
  | "coin"
  | "waterfall"
  | "pond"
  | "canal"
  | "animated-smoke"
  | "river-flow"
  | "lightbulb"
  | "town-hall"
  | "coffee-shop"
  | "umbrella-purple"
  | "umbrella-yellow"
  | "gardening-shop"
  | "ice-cream-cart"
  | "kiosk-shop"
  | "misc-shop"
  | "music-shop-guitar-1"
  | "music-shop-guitar-2"
  | "music-shop-piano"
  | "hospital"
  | "hotel"
  | "bunny-balloon"
  | "stone-long"
  | "light-chain"
  | "gate-bubbles"
  | "railway"
  | "railway-tunnel"
  | "train-barrier"
  | "train"
  | "train-station"
  | "train-station-floor"
  | "water-floor"
  | "grass-floor"
  | "sand-floor"
  | "path-stone-glb"
  | "stone-path-corner"
  | "stone-path-cross"
  | "stone-path-cross-alt"
  | "stone-path-end"
  | "stone-path-slope"
  | "stone-path-stairs"
  | "stone-path-straight"
  | "stone-path-turn"
  | "hot-air-balloon-blue"
  | "hot-air-balloon-red"
  | "chicken"
  | "custom-model";

export type TownAssetKind = "glb" | "fbx" | "primitive" | "custom";

export type TownAssetDefinition = {
  id: TownAssetId;
  name: string;
  kind: TownAssetKind;
  modelUrl?: string;
  defaultScale: Vec3;
  tint: string;
  tintStrength: number;
  metadata?: Record<string, unknown>;
  buildCost?: number;
};

export const buildAssetIds = [
  "lantern",
  "bench",
  "tree",
  "campfire",
  "gallery",
  "signboard",
  "display-frame",
  "craft-table",
  "shop-booth",
  "path-stone",
  "road",
  "road-bend",
  "floor-stone",
  "wooden-deer",
  "waterfall",
  "pond",
  "canal",
  "animated-smoke",
  "river-flow",
  "lightbulb",
  "water-floor",
  "grass-floor",
  "sand-floor",
  "path-stone-glb",
  "stone-long",
  "stone-path-corner",
  "stone-path-cross",
  "stone-path-cross-alt",
  "stone-path-end",
  "stone-path-slope",
  "stone-path-stairs",
  "stone-path-straight",
  "stone-path-turn",
  "town-hall",
  "coffee-shop",
  "umbrella-purple",
  "umbrella-yellow",
  "gardening-shop",
  "ice-cream-cart",
  "kiosk-shop",
  "misc-shop",
  "music-shop-guitar-1",
  "music-shop-guitar-2",
  "music-shop-piano",
  "hospital",
  "hotel",
  "bunny-balloon",
  "light-chain",
  "gate-bubbles",
  "railway",
  "railway-tunnel",
  "train-barrier",
  "train",
  "train-station",
  "train-station-floor",
  "hot-air-balloon-blue",
  "hot-air-balloon-red",
] as const satisfies readonly TownAssetId[];

export const townAssetRegistry = {
  tent: model("tent", "Welcome Tent", "/models/tent.glb", [1.55, 1.55, 1.55], "#fff1df", 0.08),
  fountain: model("fountain", "Fountain", "/models/fountain.glb", [1.25, 1.25, 1.25], "#eff4f3", 0.2),
  "collab-shop": model("collab-shop", "Collab Shop", "/models/collab-shop.glb", [1.65, 1.65, 1.65], "#f5e8dc", 0.18),
  tree: model("tree", "Tree", "/models/tree-pine.glb", [1.05, 1.05, 1.05], "#e6f1df", 0.2),
  "info-board": model("info-board", "Info Board", "/models/park-info-board.glb", [1.08, 1.08, 1.08], "#fff2df", 0.08),
  camping: model("camping", "Camp", "/models/camping-collection.glb", [3.05, 3.05, 3.05], "#fff2dc", 0.04),
  campfire: model("campfire", "Campfire", "/models/campfire.glb", [0.78, 0.78, 0.78], "#ffe4c8", 0.02),
  house: model("house", "House", "/models/house.glb", [4.15, 4.15, 4.15], "#fff2df", 0.04, { role: "home" }),
  nature: model("nature", "Nature Island", "/models/nature.glb", [5.35, 5.35, 5.35], "#edffd9", 0.06),
  "town-center": model("town-center", "Town Center", "/models/town-center.glb", [1.72, 1.72, 1.72], "#fff5df", 0.04),
  "wooden-deer": model("wooden-deer", "Wooden Deer", "/models/town-center.glb", [1.72, 1.72, 1.72], "#fff5df", 0.04, {
    buildCost: 2,
  }),
  "market-stalls": model("market-stalls", "Market Stalls", "/models/market-stalls.glb", [1.05, 1.05, 1.05], "#fff2df", 0.05),
  windmill: model("windmill", "Windmill", "/models/windmill.glb", [1.25, 1.25, 1.25], "#fff0df", 0.05),
  watermill: model("watermill", "Watermill", "/models/watermill.glb", [2.2, 2.2, 2.2], "#fff0df", 0.05),
  "farm-building": fbx("farm-building", "Barn", "/models/small-barn.fbx", [0.0065, 0.0065, 0.0065], "#fff1df", 0.08),
  "stall-basic": model("stall-basic", "Basic Stall", "/models/stall-basic.glb", [1.2, 1.2, 1.2], "#fff2df", 0.05),
  "stall-red": model("stall-red", "Red Stall", "/models/stall-red.glb", [1.22, 1.22, 1.22], "#fff2df", 0.05),
  "stall-green": model("stall-green", "Green Stall", "/models/stall-green.glb", [1.18, 1.18, 1.18], "#fff2df", 0.05),
  "stall-bench": model("stall-bench", "Craft Table", "/models/stall-bench.glb", [1.05, 1.05, 1.05], "#fff0df", 0.06),
  cow: primitive("cow", "Cow", [1.18, 1.18, 1.18], "#fff5df", 0.04),
  sheep: primitive("sheep", "Sheep", [1.02, 1.02, 1.02], "#fff5df", 0.04),
  pig: model("pig", "Pig", "/models/town-expansion/Pig.glb", [1, 1, 1], "#fff5df", 0.02),
  chicken: model("chicken", "Chicken", "/models/town-expansion/Chicken.glb", [1.15, 1.15, 1.15], "#fff5df", 0.02),
  llama: primitive("llama", "Llama", [1.08, 1.08, 1.08], "#fff5df", 0.04),
  gallery: model("gallery", "Gallery", "/models/gallery-frame.glb", [1.2, 1.2, 1.2], "#fff5df", 0.08, { role: "gallery" }),
  signboard: model("signboard", "Signboard", "/models/park-info-board.glb", [1.08, 1.08, 1.08], "#fff2df", 0.08),
  "display-frame": model("display-frame", "Display Frame", "/models/gallery-frame.glb", [0.92, 0.92, 0.92], "#f4f3ee", 0.12, {
    role: "display",
  }),
  "craft-table": model("craft-table", "Craft Table", "/models/stall-bench.glb", [1.05, 1.05, 1.05], "#fff0df", 0.06),
  "shop-booth": model("shop-booth", "Shop Booth", "/models/stall-red.glb", [1.15, 1.15, 1.15], "#fff2df", 0.05),
  bench: model("bench", "Bench", "/models/town-props/bench.glb", [0.9, 0.9, 0.9], "#fff0df", 0.04),
  "bench-short": model("bench-short", "Short Bench", "/models/town-props/bench-short.glb", [0.9, 0.9, 0.9], "#fff0df", 0.04),
  cart: model("cart", "Market Cart", "/models/town-props/cart.glb", [0.78, 0.78, 0.78], "#fff1df", 0.04),
  fence: model("fence", "Fence", "/models/town-props/fence.glb", [1, 1, 1], "#fff0df", 0.05),
  "fence-gate": model("fence-gate", "Fence Gate", "/models/town-props/fence-gate.glb", [1, 1, 1], "#fff0df", 0.05),
  "fence-curved": model("fence-curved", "Curved Fence", "/models/town-props/fence-curved.glb", [1, 1, 1], "#fff0df", 0.05),
  lantern: model("lantern", "Lantern", "/models/town-props/lantern.glb", [0.92, 0.92, 0.92], "#fff3d6", 0.04),
  "rock-small": model("rock-small", "Small Rock", "/models/town-props/rock-small.glb", [0.9, 0.9, 0.9], "#eef0e9", 0.06),
  "rock-wide": model("rock-wide", "Wide Rock", "/models/town-props/rock-wide.glb", [0.9, 0.9, 0.9], "#eef0e9", 0.06),
  hedge: model("hedge", "Hedge", "/models/town-props/hedge.glb", [1, 1, 1], "#e8f4dc", 0.1),
  road: model("road", "Grey Road Tile", "/models/town-props/road.glb", [1, 1, 1], "#f5efe2", 0.04, { buildCost: 0 }),
  "road-bend": model("road-bend", "Curved Grey Tile", "/models/town-props/road-bend.glb", [1, 1, 1], "#f5efe2", 0.04, {
    buildCost: 0,
  }),
  "floor-stone": model("floor-stone", "Brown Plaza Tile", "/models/town-props/floor-stone.glb", [1, 1, 1], "#f5efe2", 0.04, {
    buildCost: 0,
  }),
  "path-stone": primitive("path-stone", "Cream Path Tile", [0.9, 0.08, 0.56], "#f5efe2", 0, { buildCost: 0 }),
  "grass-tuft": primitive("grass-tuft", "Grass Tuft", [0.5, 0.5, 0.5], "#9cbb8e", 0),
  "contact-sign": primitive("contact-sign", "Contact Sign", [1.2, 1.2, 1.2], "#f1d5b7", 0),
  "hidden-star": primitive("hidden-star", "Hidden Star", [0.32, 0.32, 0.32], "#ffe58f", 0),
  coin: model("coin", "Daily Coin", "/models/coin.glb", [0.55, 0.55, 0.55], "#ffe58f", 0.02),
  waterfall: model("waterfall", "Waterfall", "/models/waterfall.glb", [0.08, 0.08, 0.08], "#dff8ff", 0.04, { buildCost: 0 }),
  pond: model("pond", "Pond", "/models/pond.glb", [0.04, 0.04, 0.04], "#dff8ff", 0.04, { buildCost: 0 }),
  canal: model("canal", "Canal", "/models/canal.glb", [0.000003, 0.000003, 0.000003], "#dff8ff", 0.04, { buildCost: 0 }),
  "animated-smoke": primitive("animated-smoke", "Animated Smoke", [1, 1, 1], "#eef1ef", 0, { buildCost: 0, opacity: 0.7 }),
  "river-flow": primitive("river-flow", "River Flow", [1.8, 1, 0.7], "#8edfed", 0, { buildCost: 0 }),
  lightbulb: primitive("lightbulb", "Lightbulb", [1, 1, 1], "#ffe58f", 0, { buildCost: 0 }),
  "town-hall": model("town-hall", "Town Hall", "/models/town-expansion/TownHall.glb", [0.9, 0.9, 0.9], "#fff4e7", 0.02),
  "coffee-shop": model("coffee-shop", "Coffee Shop", "/models/town-expansion/Coffee_Shop.glb", [1, 1, 1], "#fff5ed", 0.02),
  "umbrella-purple": model("umbrella-purple", "Purple Umbrella", "/models/town-expansion/Umbrella_Purple.glb", [1, 1, 1], "#fff5ed", 0.01),
  "umbrella-yellow": model("umbrella-yellow", "Yellow Umbrella", "/models/town-expansion/Umbrella_Yellow.glb", [1, 1, 1], "#fff5ed", 0.01),
  "gardening-shop": model("gardening-shop", "Gardening Shop", "/models/town-expansion/Gardening_Shop.glb", [1, 1, 1], "#f3ffe9", 0.02),
  "ice-cream-cart": model("ice-cream-cart", "Ice Cream Cart", "/models/town-expansion/IceCreamCart.glb", [1, 1, 1], "#fff5ed", 0.01),
  "kiosk-shop": model("kiosk-shop", "Kiosk Shop", "/models/town-expansion/Kiosk_Shop.glb", [0.85, 0.85, 0.85], "#fff5ed", 0.02),
  "misc-shop": model("misc-shop", "Corner Shop", "/models/town-expansion/Misc_Shop_1.glb", [1, 1, 1], "#fff5ed", 0.02),
  "music-shop-guitar-1": model("music-shop-guitar-1", "Music Shop Guitar 1", "/models/music-shop/guitar1.glb", [1, 1, 1], "#fff5ed", 0.01),
  "music-shop-guitar-2": model("music-shop-guitar-2", "Music Shop Guitar 2", "/models/music-shop/guitar2.glb", [1, 1, 1], "#fff5ed", 0.01),
  "music-shop-piano": model("music-shop-piano", "Music Shop Piano", "/models/music-shop/piano.glb", [1, 1, 1], "#fff5ed", 0.01),
  hospital: model("hospital", "Hospital", "/models/town-expansion/Hospital.glb", [0.92, 0.92, 0.92], "#f4fbff", 0.02),
  hotel: model("hotel", "Hotel", "/models/town-expansion/Hotel.glb", [0.92, 0.92, 0.92], "#fff5ed", 0.02),
  "bunny-balloon": model("bunny-balloon", "Flying Bunny Balloon", "/models/town-expansion/White_BunnyBalloon-Flying.glb", [1, 1, 1], "#ffffff", 0.01),
  "stone-long": model("stone-long", "Long Stone Path", "/models/town-expansion/StoneLong_x1.glb", [3, 1, 3], "#f6f0e7", 0.02, { buildCost: 0 }),
  "light-chain": model("light-chain", "Light Chain", "/models/town-expansion/LightChain.glb", [1.7, 1.7, 1.7], "#fff8dd", 0.01),
  "gate-bubbles": model("gate-bubbles", "Bubble Welcome Gate", "/models/town-expansion/Gate_Bubbles.glb", [0.95, 0.95, 0.95], "#fff6ee", 0.01),
  railway: model("railway", "Railway", "/models/town-expansion/Railway.glb", [1, 1, 1], "#f5efe7", 0.02),
  "railway-tunnel": model("railway-tunnel", "Railway Tunnel", "/models/town-expansion/Railway_Tunnel.glb", [0.75, 0.75, 0.75], "#f5efe7", 0.02),
  "train-barrier": model("train-barrier", "Train Barrier", "/models/town-expansion/TrainBarrier.glb", [0.75, 0.75, 0.75], "#fff4e8", 0.01),
  train: model("train", "Train", "/models/town-expansion/Train.glb", [0.72, 0.72, 0.72], "#fff4e8", 0.01),
  "train-station": model("train-station", "Train Station", "/models/town-expansion/TrainStation.glb", [1.1, 1.1, 1.1], "#fff4e8", 0.02),
  "train-station-floor": model("train-station-floor", "Station Platform", "/models/town-expansion/TrainStationFloor.glb", [1.2, 1.2, 1.2], "#f5efe7", 0.02),
  "water-floor": model("water-floor", "Water Floor", "/models/town-expansion/Water.glb", [1, 1, 1], "#dffaff", 0.02, { buildCost: 0 }),
  "grass-floor": model("grass-floor", "Grass Floor", "/models/town-expansion/Floor_Grass.glb", [1, 1, 1], "#edffe4", 0.02, { buildCost: 0 }),
  "sand-floor": custom("sand-floor", "Sand Floor", "/models/town-expansion/Sand_Plane.png", [6, 1, 6], "#fff0c9", { buildCost: 0 }),
  "path-stone-glb": model("path-stone-glb", "Small Stone Path", "/models/town-expansion/PathStone.glb", [3, 1, 3], "#f6f0e7", 0.02, { buildCost: 0 }),
  "stone-path-corner": model("stone-path-corner", "Stone Path Corner", "/models/town-expansion/StonePath_Corner.glb", [1, 1, 1], "#f6f0e7", 0.02, { buildCost: 0 }),
  "stone-path-cross": model("stone-path-cross", "Stone Path Cross", "/models/town-expansion/StonePath_Cross (1).glb", [1, 1, 1], "#f6f0e7", 0.02, { buildCost: 0 }),
  "stone-path-cross-alt": model("stone-path-cross-alt", "Stone Path Cross Alternate", "/models/town-expansion/StonePath_Cross.glb", [1, 1, 1], "#f6f0e7", 0.02, { buildCost: 0 }),
  "stone-path-end": model("stone-path-end", "Stone Path End", "/models/town-expansion/StonePath_End.glb", [1, 1, 1], "#f6f0e7", 0.02, { buildCost: 0 }),
  "stone-path-slope": model("stone-path-slope", "Stone Path Slope", "/models/town-expansion/StonePath_Slope.glb", [1, 1, 1], "#f6f0e7", 0.02, { buildCost: 0 }),
  "stone-path-stairs": model("stone-path-stairs", "Stone Path Stairs", "/models/town-expansion/StonePath_Stairs.glb", [1, 1, 1], "#f6f0e7", 0.02, { buildCost: 0 }),
  "stone-path-straight": model("stone-path-straight", "Stone Path Straight", "/models/town-expansion/StonePath_Straight.glb", [1, 1, 1], "#f6f0e7", 0.02, { buildCost: 0 }),
  "stone-path-turn": model("stone-path-turn", "Stone Path Turn", "/models/town-expansion/StonePath_Turn.glb", [1, 1, 1], "#f6f0e7", 0.02, { buildCost: 0 }),
  "hot-air-balloon-blue": model("hot-air-balloon-blue", "Blue Hot Air Balloon", "/models/town-expansion/HotAirBalloon_Blue.glb", [0.9, 0.9, 0.9], "#ffffff", 0.01),
  "hot-air-balloon-red": model("hot-air-balloon-red", "Red Hot Air Balloon", "/models/town-expansion/HotAirBalloon_Red.glb", [0.9, 0.9, 0.9], "#ffffff", 0.01),
  "custom-model": custom("custom-model", "Custom Model", undefined, [1, 1, 1], "#ffffff", { buildCost: 0 }),
} as const satisfies Record<TownAssetId, TownAssetDefinition>;

function model(
  id: TownAssetId,
  name: string,
  modelUrl: string,
  defaultScale: Vec3,
  tint: string,
  tintStrength: number,
  metadata?: Record<string, unknown>
): TownAssetDefinition {
  return { id, name, kind: "glb", modelUrl, defaultScale, tint, tintStrength, metadata, buildCost: getBuildCost(metadata) };
}

function fbx(
  id: TownAssetId,
  name: string,
  modelUrl: string,
  defaultScale: Vec3,
  tint: string,
  tintStrength: number
): TownAssetDefinition {
  return { id, name, kind: "fbx", modelUrl, defaultScale, tint, tintStrength };
}

function primitive(
  id: TownAssetId,
  name: string,
  defaultScale: Vec3,
  tint: string,
  tintStrength: number,
  metadata?: Record<string, unknown>
): TownAssetDefinition {
  return { id, name, kind: "primitive", defaultScale, tint, tintStrength, metadata, buildCost: getBuildCost(metadata) };
}

function custom(
  id: TownAssetId,
  name: string,
  modelUrl: string | undefined,
  defaultScale: Vec3,
  tint: string,
  metadata?: Record<string, unknown>
): TownAssetDefinition {
  return { id, name, kind: "custom", modelUrl, defaultScale, tint, tintStrength: 0, metadata, buildCost: getBuildCost(metadata) };
}

function getBuildCost(metadata?: Record<string, unknown>) {
  return typeof metadata?.buildCost === "number" ? metadata.buildCost : 1;
}
