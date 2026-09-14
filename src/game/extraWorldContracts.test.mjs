import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { hiddenStarStickerMap } from "../data/stickerDefinitions.ts";
import { getHotspotsForScene, hotspots } from "../data/hotspots.ts";
import { WORLD_SCENE_IDS } from "./sceneIds.ts";

assert.deepEqual(WORLD_SCENE_IDS, {
  outside: "town",
  tentRoom: "tentRoom",
  campArea: "campArea",
  coffeeShop: "coffeeShop",
  flowerShop: "flowerShop",
  musicShop: "musicShop",
});
assert.deepEqual(Object.keys(hiddenStarStickerMap).sort(), ["camp-hidden-star-a", "camp-hidden-star-b", "camp-hidden-star-c"]);

const tentPortal = hotspots.find((hotspot) => hotspot.id === "tent-entrance");
const campPortal = hotspots.find((hotspot) => hotspot.id === "camp-entrance");
assert.equal(tentPortal?.action?.targetScene, "tentRoom");
assert.equal(tentPortal?.modal.title, "Main Town Room", "the town portal names the replacement room");
assert.equal(campPortal?.action?.targetScene, "campArea");
const mainTownRoomHotspots = getHotspotsForScene("tentRoom");
assert.equal(mainTownRoomHotspots.find((hotspot) => hotspot.id === "tent-exit")?.label, "Main Town Door");
assert.equal(mainTownRoomHotspots.some((hotspot) => hotspot.modal.variant === "stickerAlbum"), false, "obsolete craft interactions are removed");
assert.ok(getHotspotsForScene("campArea").some((hotspot) => hotspot.id === "camp-exit"));
assert.equal(getHotspotsForScene("campArea").some((hotspot) => hotspot.modal.variant === "campfire"), false);

for (const shop of [
  { portalId: "service-coffee", scene: "coffeeShop", npcId: "coffee-shop-chef", serviceId: "coffee", exitId: "coffee-shop-exit" },
  { portalId: "service-garden", scene: "flowerShop", npcId: "flower-shop-farmer", serviceId: "garden", exitId: "flower-shop-exit" },
  { portalId: "service-lost-found", scene: "musicShop", npcId: "music-shop-streamer", serviceId: "lost-found", exitId: "music-shop-exit" },
]) {
  const portal = hotspots.find((hotspot) => hotspot.id === shop.portalId);
  assert.equal(portal?.action?.targetScene, shop.scene, `${shop.portalId} enters its shop room`);

  const roomHotspots = getHotspotsForScene(shop.scene);
  const npc = roomHotspots.find((hotspot) => hotspot.id === shop.npcId);
  assert.equal(npc?.serviceId, shop.serviceId, `${shop.npcId} opens the correct service quest`);
  assert.equal(npc?.modal.variant, "townService", `${shop.npcId} is the room's quest interaction`);
  assert.equal(roomHotspots.find((hotspot) => hotspot.id === shop.exitId)?.action?.targetScene, "town", `${shop.exitId} returns outside`);
}

const movedChefHotspot = getHotspotsForScene("coffeeShop", {
  "coffee-shop-chef": { position: [1.1, 0.25, -2.2], rotationY: 2.4, scaleMultiplier: 1.2 },
}).find((hotspot) => hotspot.id === "coffee-shop-chef");
assert.deepEqual(movedChefHotspot?.position, [1.1, 0.25, -2.2], "the Chef quest interaction follows its saved Admin position");
assert.equal(movedChefHotspot?.radius, 1.62, "the Chef interaction range follows its saved Admin size");

const musicExit = getHotspotsForScene("musicShop").find((hotspot) => hotspot.id === "music-shop-exit");
assert.deepEqual(musicExit?.position, [1.7, 0.2, -3.5], "the Music Shop exit starts at the visible back door");
const movedMusicExit = getHotspotsForScene("musicShop", {
  "music-shop-exit": { position: [2.1, 0.15, -2.6], rotationY: 0, scaleMultiplier: 1.2 },
}).find((hotspot) => hotspot.id === "music-shop-exit");
assert.deepEqual(movedMusicExit?.position, [2.1, 0.15, -2.6], "the Music Shop exit follows its saved Admin position");
assert.equal(movedMusicExit?.radius, 1.5, "the Music Shop exit range follows its saved Admin size");

for (const assetPath of [
  "../../public/models/shop-interiors/coffee-shop.glb",
  "../../public/models/shop-interiors/flower-shop.glb",
  "../../public/models/shop-interiors/main-town-room.glb",
  "../../public/models/shop-interiors/guitar-room.glb",
  "../../public/models/music-shop/guitar1.glb",
  "../../public/models/music-shop/guitar2.glb",
  "../../public/models/music-shop/piano.glb",
  "../../public/models/stickman/Professional-Stickman.fbx",
  "../../public/models/stickman/Flyx_Color-v1.png",
]) {
  const assetUrl = new URL(assetPath, import.meta.url);
  assert.ok(existsSync(assetUrl), `${assetPath} is packaged with the game`);
  assert.ok(readFileSync(assetUrl).byteLength > 0, `${assetPath} is not empty`);
}
