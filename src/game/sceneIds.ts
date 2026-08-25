export const WORLD_SCENE_IDS = {
  outside: "town",
  tentRoom: "tentRoom",
  campArea: "campArea",
  coffeeShop: "coffeeShop",
  flowerShop: "flowerShop",
  musicShop: "musicShop",
} as const;

export type SceneId = "town" | "room" | "tentRoom" | "campArea" | "coffeeShop" | "flowerShop" | "musicShop";

