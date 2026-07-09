import type { Vec3 } from "../types";

export type AssetId = "tree" | "campfire" | "gallery" | "signboard" | "display-frame" | "craft-table" | "shop-booth";

export type AssetDefinition = {
  id: AssetId;
  name: string;
  modelUrl: string;
  defaultScale: Vec3;
  tint: string;
  tintStrength: number;
  metadata?: Record<string, unknown>;
};

export const assets: AssetDefinition[] = [
  {
    id: "tree",
    name: "Tree",
    modelUrl: "/models/tree-pine.glb",
    defaultScale: [1.05, 1.05, 1.05],
    tint: "#e6f1df",
    tintStrength: 0.2,
  },
  {
    id: "campfire",
    name: "Campfire",
    modelUrl: "/models/campfire.glb",
    defaultScale: [0.78, 0.78, 0.78],
    tint: "#ffe4c8",
    tintStrength: 0.02,
  },
  {
    id: "gallery",
    name: "Gallery",
    modelUrl: "/models/gallery-frame.glb",
    defaultScale: [1.2, 1.2, 1.2],
    tint: "#fff5df",
    tintStrength: 0.08,
    metadata: { role: "gallery" },
  },
  {
    id: "signboard",
    name: "Signboard",
    modelUrl: "/models/park-info-board.glb",
    defaultScale: [1.08, 1.08, 1.08],
    tint: "#fff2df",
    tintStrength: 0.08,
  },
  {
    id: "display-frame",
    name: "Display Frame",
    modelUrl: "/models/gallery-frame.glb",
    defaultScale: [0.92, 0.92, 0.92],
    tint: "#f4f3ee",
    tintStrength: 0.12,
    metadata: { role: "display" },
  },
  {
    id: "craft-table",
    name: "Craft Table",
    modelUrl: "/models/stall-bench.glb",
    defaultScale: [1.05, 1.05, 1.05],
    tint: "#fff0df",
    tintStrength: 0.06,
  },
  {
    id: "shop-booth",
    name: "Shop Booth",
    modelUrl: "/models/stall-red.glb",
    defaultScale: [1.15, 1.15, 1.15],
    tint: "#fff2df",
    tintStrength: 0.05,
  },
];

export const assetsById = Object.fromEntries(assets.map((asset) => [asset.id, asset])) as Record<AssetId, AssetDefinition>;
