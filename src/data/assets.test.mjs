import assert from "node:assert/strict";
import { assetsById } from "./assets.ts";
import { buildAssetIds } from "./assetRegistry.ts";

assert.equal(assetsById["path-stone"].buildCost, 0, "cream path stones are free build tiles");
assert.equal(assetsById.road.buildCost, 0, "grey road tiles are free build tiles");
assert.equal(assetsById["road-bend"].buildCost, 0, "curved grey road tiles are free build tiles");
assert.equal(assetsById["floor-stone"].buildCost, 0, "brown plaza tiles are free build tiles");
assert.equal(assetsById["wooden-deer"].buildCost, 2, "wooden deer statue costs two coins");

for (const assetId of ["waterfall", "pond", "canal", "animated-smoke", "river-flow", "lightbulb"]) {
  assert.ok(buildAssetIds.includes(assetId), `${assetId} is available in Build mode`);
  assert.ok(assetsById[assetId], `${assetId} has a registered definition`);
  assert.equal(assetsById[assetId].buildCost, 0, `${assetId} can be placed repeatedly without coins`);
}

const expansionAssets = {
  "town-hall": "/models/town-expansion/TownHall.glb",
  "coffee-shop": "/models/town-expansion/Coffee_Shop.glb",
  "umbrella-purple": "/models/town-expansion/Umbrella_Purple.glb",
  "umbrella-yellow": "/models/town-expansion/Umbrella_Yellow.glb",
  "gardening-shop": "/models/town-expansion/Gardening_Shop.glb",
  "ice-cream-cart": "/models/town-expansion/IceCreamCart.glb",
  "kiosk-shop": "/models/town-expansion/Kiosk_Shop.glb",
  "misc-shop": "/models/town-expansion/Misc_Shop_1.glb",
  "music-shop-guitar-1": "/models/music-shop/guitar1.glb",
  "music-shop-guitar-2": "/models/music-shop/guitar2.glb",
  "music-shop-piano": "/models/music-shop/piano.glb",
  hospital: "/models/town-expansion/Hospital.glb",
  hotel: "/models/town-expansion/Hotel.glb",
  "bunny-balloon": "/models/town-expansion/White_BunnyBalloon-Flying.glb",
  "light-chain": "/models/town-expansion/LightChain.glb",
  "gate-bubbles": "/models/town-expansion/Gate_Bubbles.glb",
  railway: "/models/town-expansion/Railway.glb",
  "railway-tunnel": "/models/town-expansion/Railway_Tunnel.glb",
  "train-barrier": "/models/town-expansion/TrainBarrier.glb",
  train: "/models/town-expansion/Train.glb",
  "train-station": "/models/town-expansion/TrainStation.glb",
  "train-station-floor": "/models/town-expansion/TrainStationFloor.glb",
  "hot-air-balloon-blue": "/models/town-expansion/HotAirBalloon_Blue.glb",
  "hot-air-balloon-red": "/models/town-expansion/HotAirBalloon_Red.glb",
};

for (const [assetId, modelUrl] of Object.entries(expansionAssets)) {
  assert.equal(assetsById[assetId]?.modelUrl, modelUrl, `${assetId} uses the supplied expansion model`);
  assert.ok(buildAssetIds.includes(assetId), `${assetId} can be added from the Admin asset catalog`);
}

const freeBuildAssets = [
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
];

for (const assetId of freeBuildAssets) {
  assert.ok(buildAssetIds.includes(assetId), `${assetId} is available to users and Admin`);
  assert.equal(assetsById[assetId]?.buildCost, 0, `${assetId} is free`);
}

assert.equal(assetsById.pig.modelUrl, "/models/town-expansion/Pig.glb", "pig uses the supplied GLB instead of the legacy FBX");
assert.equal(assetsById.chicken.modelUrl, "/models/town-expansion/Chicken.glb", "chicken uses the supplied GLB");
for (const animalId of ["cow", "sheep", "llama"]) {
  assert.equal(assetsById[animalId].kind, "primitive", `${animalId} renders only the small low-poly model`);
  assert.equal(assetsById[animalId].modelUrl, undefined, `${animalId} does not layer a large FBX over the low-poly model`);
}
assert.equal(assetsById["custom-model"].buildCost, 0, "future custom-folder GLBs are free");

assert.deepEqual(assetsById.pond.defaultScale, [0.04, 0.04, 0.04]);
assert.deepEqual(assetsById.waterfall.defaultScale, [0.08, 0.08, 0.08]);
assert.deepEqual(assetsById.canal.defaultScale, [0.000003, 0.000003, 0.000003]);
