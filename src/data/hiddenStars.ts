import type { Vec3 } from "../types";
import { townLayoutItems } from "./townLayout.ts";

export const HIDDEN_STAR_PICKUP_RADIUS = 2.5;

export type HiddenStarSpawn = {
  id: string;
  position: Vec3;
  rotationY: number;
  scale: Vec3;
};

export function getHiddenStarSpawns(): HiddenStarSpawn[] {
  return townLayoutItems
    .filter((item) => item.assetId === "hidden-star")
    .map((item) => ({
      id: item.id,
      position: [...item.position],
      rotationY: item.rotation[1],
      scale: [...item.scale],
    }));
}
