import assert from "node:assert/strict";
import * as townLayout from "./townLayout.ts";
import {
  townHotspotPositions,
  townLayoutItems,
  TOWN_MOVEMENT_BOUNDS,
  TOWN_OUTER_GROUND_RADIUS,
  townPlayerSpawn,
  getTownVisitAreas,
  townVisitAreas,
  townZones,
} from "./townLayout.ts";
import { AUTHORED_ADMIN_TRANSFORMS } from "./authoredAdminTransforms.ts";

const requiredZones = ["entrance", "central_plaza", "main_tent", "market", "nature_camp", "village", "gallery", "shopping_street", "rail_station", "sky_park"];

assert.deepEqual(townZones, requiredZones, "town layout exposes the required zone order");
assert.deepEqual(townPlayerSpawn, [0, 0, 4.2], "player spawns clear of the fountain collider");
assert.ok(TOWN_OUTER_GROUND_RADIUS >= 90, "the outer grass ground covers the full northern nature and river walk area");
assert.ok(TOWN_MOVEMENT_BOUNDS.minX <= -54, "the player can reach the west side of the nature reserve");
assert.ok(TOWN_MOVEMENT_BOUNDS.maxZ >= 64, "the player can walk beyond the old northern nature limit");
assert.ok(TOWN_MOVEMENT_BOUNDS.maxX >= 32, "the player can reach the eastern shopping street");
assert.ok(TOWN_MOVEMENT_BOUNDS.maxZ >= 74, "the player can reach the railway tunnel");

for (const zone of requiredZones) {
  assert.ok(townLayoutItems.some((item) => item.zone === zone), `${zone} has at least one placed object`);
}

assert.deepEqual(townHotspotPositions.circus, [1.686, 0, -10.218], "main tent hotspot follows the baked landmark");
assert.deepEqual(townHotspotPositions.fountain, [-1.476, 0, 1.344], "fountain hotspot follows the baked landmark");
assert.ok(townHotspotPositions.shop[0] > 6, "shop hotspot is on the right-side market zone");
assert.ok(townHotspotPositions.house[0] < -4 && townHotspotPositions.house[2] < -5, "house hotspot is in the back-left village");
assert.ok(townHotspotPositions.gallery[2] > 3, "gallery/signboard zone sits near the front path");
assert.ok(townHotspotPositions["animal-cow"][0] <= -22, "animal habitat sits well outside the town core");
assert.ok(townHotspotPositions["animal-cow"][2] >= 7, "animal habitat is a left-side paddock before the forest backdrop");

const natureIsland = townLayoutItems.find((item) => item.id === "camp-nature-island");
const campingSet = townLayoutItems.find((item) => item.id === "camp-collection");
const habitatBarn = townLayoutItems.find((item) => item.id === "camp-barn");
const campfire = townLayoutItems.find((item) => item.id === "camp-fire");
const villageFenceItems = townLayoutItems.filter((item) => item.id.startsWith("village-fence"));

assert.ok(natureIsland, "nature asset remains in the scene as the animal habitat backdrop");
assert.equal(natureIsland?.zone, "nature_camp", "nature asset belongs to the nature camp zone");
assert.ok((natureIsland?.position[0] ?? 0) <= -28, "large nature asset is placed far away from the town core");
assert.ok(campingSet, "camping collection remains in the scene");
assert.ok(campfire, "campfire remains in the camp clearing");
assert.ok(distance2D(natureIsland, campingSet) >= 11, "nature habitat and camp collection are separate areas");
assert.ok(distance2D(natureIsland, campfire) >= 10, "nature habitat and campfire are not mixed together");
assert.equal(habitatBarn?.zone, "nature_camp", "barn is part of the animal habitat, not isolated village dressing");
assert.ok((habitatBarn?.position[0] ?? 0) <= -22, "barn sits near the animal habitat");
assert.ok(distance2D(natureIsland, habitatBarn) >= 12, "barn has a clear paddock buffer from the oversized forest canopy");
assert.ok(distance2D(natureIsland, habitatBarn) <= 34, "barn still reads as part of the nature habitat backdrop");
for (const fence of villageFenceItems) {
  assert.ok(Math.hypot(fence.position[0] - townHotspotPositions.house[0], fence.position[2] - townHotspotPositions.house[2]) >= 3.2, `${fence.id} does not overlap the house front`);
}

const legacyPathItems = townLayoutItems.filter((item) => item.assetId === "road" || item.assetId === "road-bend" || item.assetId === "path-stone");
assert.equal(legacyPathItems.length, 0, "legacy grey road/path tiles stay out of the curated town layout");
assert.equal(townLayoutItems.some((item) => item.assetId === "floor-stone"), false, "static plaza floor tiles are removed from the town layout");
assert.equal(townLayoutItems.some((item) => item.assetId === "town-center"), false, "wooden deer statue is not a static plaza object");

const authoredTownTransforms = Object.entries(AUTHORED_ADMIN_TRANSFORMS).filter(([id]) => !id.startsWith("room-"));
assert.equal(authoredTownTransforms.length, townLayout.townEditableAssetIds.length, "all exported town transforms are represented");
for (const [id, transform] of authoredTownTransforms) {
  const item = townLayoutItems.find((candidate) => candidate.id === id);
  assert.ok(item, `${id} exists in the authored town layout`);
  assert.deepEqual(item?.position, transform.position, `${id} uses the baked position`);
  assert.equal(item?.rotation[1], transform.rotationY, `${id} uses the baked rotation`);
}
assert.equal(townLayoutItems.find((item) => item.id === "entrance-arch-left")?.scale[0], 2.7);
assert.equal(townLayoutItems.find((item) => item.id === "plaza-fountain")?.scale[0], 2.5);
assert.equal(townLayoutItems.find((item) => item.id === "plaza-bench-west")?.scale[0], 1.23);
assert.equal(townLayoutItems.find((item) => item.id === "main-welcome-tent")?.scale[0], 1.35);
assert.equal(townLayoutItems.find((item) => item.id === "market-stalls-large")?.scale[0], 1.56);
assert.deepEqual(
  townLayoutItems.find((item) => item.id === "market-collab-shop")?.metadata?.gameplayCollider,
  { mode: "block", width: 1, depth: 1.4, height: 1.8, offset: [0, 0, 0], rampDirection: -1 },
  "authored collision edits become runtime defaults",
);
assert.ok((natureIsland?.scale[0] ?? 0) >= 7, "nature backdrop is large enough to make the character feel small");
assert.ok((natureIsland?.scale[0] ?? 0) >= 11, "nature uses the approved larger admin default");
assert.equal(natureIsland?.position[1], -7.815, "nature height matches the approved admin default");
assert.equal(natureIsland?.position[2], 49, "nature Z position matches the approved admin default");

const habitatAnimals = townLayoutItems.filter((item) => item.id.startsWith("camp-") && ["cow", "sheep", "pig", "llama", "chicken"].includes(item.assetId));
assert.equal(habitatAnimals.length, 5, "the habitat includes the supplied chicken and four existing animals");
for (const animal of habitatAnimals) {
  assert.ok(animal.position[0] <= -30, `${animal.id} stays in the nature paddock, away from the camp tent`);
  assert.ok(animal.position[2] >= 24, `${animal.id} starts inside the nature meadow instead of beside the barn`);
  assert.ok(distance2D(animal, campfire) >= 8, `${animal.id} remains separated from the camp clearing`);
  assert.ok((animal.wanderRadius ?? 0) >= 10, `${animal.id} can roam broadly across the nature habitat`);
}

assert.equal(townLayoutItems.find((item) => item.id === "main-welcome-tent")?.assetId, "town-hall", "the Town Hall replaces the exterior tent without breaking the stable portal ID");
assert.ok(townLayoutItems.some((item) => item.assetId === "gate-bubbles" && item.zone === "entrance"), "the town entrance uses Gate Bubbles");

const shoppingStreet = townLayoutItems.filter((item) => item.zone === "shopping_street");
for (const assetId of ["coffee-shop", "umbrella-purple", "umbrella-yellow", "gardening-shop", "ice-cream-cart", "misc-shop", "music-shop-guitar-1", "music-shop-guitar-2", "music-shop-piano", "hospital", "hotel", "bunny-balloon", "stone-path-cross", "stone-long", "light-chain"]) {
  assert.ok(shoppingStreet.some((item) => item.assetId === assetId), `${assetId} is composed into the shopping street`);
}
for (const assetId of ["music-shop-guitar-1", "music-shop-guitar-2"]) {
  assert.ok((shoppingStreet.find((item) => item.assetId === assetId)?.scale[0] ?? 0) >= 1.4, `${assetId} reads clearly beside the shop entrance`);
}
assert.ok((shoppingStreet.find((item) => item.assetId === "music-shop-piano")?.position[2] ?? 99) < 16, "the exterior piano stays clear of the yellow umbrella");
const policeStation = shoppingStreet.find((item) => item.id === "street-kiosk-a");
assert.equal(policeStation?.assetId, "custom-model", "the highlighted kiosk uses the supplied police-station model");
assert.equal(policeStation?.metadata?.modelUrl, "/models/custom/new/PoliceStation_1Light.glb", "the police-station model loads from the Build catalog");
assert.equal(policeStation?.hotspotId, "service-kiosk-news", "replacing the kiosk keeps its existing service interaction");
assert.equal(shoppingStreet.filter((item) => item.assetId === "kiosk-shop").length, 2, "the other two kiosk shops remain unchanged");

const railwayDistrict = townLayoutItems.filter((item) => item.zone === "rail_station");
for (const assetId of ["railway", "railway-tunnel", "train-barrier", "train", "train-station", "train-station-floor"]) {
  assert.ok(railwayDistrict.some((item) => item.assetId === assetId), `${assetId} is composed into the railway district`);
}

const skyPark = townLayoutItems.filter((item) => item.zone === "sky_park");
assert.deepEqual(skyPark.map((item) => item.assetId).sort(), ["hot-air-balloon-blue", "hot-air-balloon-red"], "both hot-air balloons occupy the open skyline");
assert.ok(skyPark.every((item) => item.position[1] >= 12), "hot-air balloons float above ground assets");

const curatedExpansionIds = townLayoutItems
  .filter((item) => ["shopping_street", "rail_station", "sky_park"].includes(item.zone) || item.assetId === "gate-bubbles" || item.assetId === "town-hall")
  .map((item) => item.id);
for (const id of curatedExpansionIds) {
  assert.ok(townLayout.townEditableAssetIds.includes(id), `${id} is editable through Admin`);
}

const hiddenStars = townLayoutItems.filter((item) => item.assetId === "hidden-star");
assert.equal(hiddenStars.length, 3, "three hidden stars are available for the Star Finder quest");
for (const star of hiddenStars) {
  assert.ok(star.scale[0] >= 0.7, `${star.id} is large enough to be spotted in the forest`);
}

const curatedProps = new Set(townLayoutItems.map((item) => item.assetId));
for (const assetId of ["bench", "cart", "fence", "lantern", "rock-small", "hedge"]) {
  assert.ok(curatedProps.has(assetId), `${assetId} is used as a curated town prop`);
}

assert.deepEqual(
  townVisitAreas.map((area) => area.id).sort(),
  ["camp", "printing_booth"],
  "quest visit areas stay registered"
);
assert.ok(townVisitAreas.find((area) => area.id === "printing_booth")?.x > 6, "printing booth quest area is in market");
assert.ok(townVisitAreas.find((area) => area.id === "camp")?.x <= -18, "camp quest area follows the separated distant camp clearing");
assert.deepEqual(
  getTownVisitAreas({ "camp-collection": { position: [-38.5, -0.83, 7.15] } }).find((area) => area.id === "camp"),
  { id: "camp", scene: "town", x: -38.5, z: 7.15, radius: 5.2 },
  "moving the camp through admin also moves its quest visit area"
);

assert.equal(typeof townLayout.getTownStickerLandmarkAreas, "function", "town exposes sticker landmark areas");
const stickerLandmarks = townLayout.getTownStickerLandmarkAreas();
assert.deepEqual(
  [...new Set(stickerLandmarks.map((area) => area.eventId))].sort(),
  ["collab-shop", "cozy-bench", "fountain", "pastel-windmill", "town-lantern", "welcome-tent"],
  "all six Town sticker landmarks have discovery areas"
);
assert.equal(stickerLandmarks.filter((area) => area.eventId === "cozy-bench").length, 2, "either plaza bench unlocks Cozy Bench");
assert.equal(stickerLandmarks.filter((area) => area.eventId === "town-lantern").length, 2, "either plaza lantern unlocks Town Lantern");
assert.deepEqual(
  townLayout.getTownStickerLandmarkAreas({ "village-windmill": { position: [20, 0, 21] } }).find((area) => area.eventId === "pastel-windmill")?.position,
  [20, 0, 21],
  "admin overrides move matching sticker discovery areas"
);

function distance2D(a, b) {
  assert.ok(a, "first item exists for distance check");
  assert.ok(b, "second item exists for distance check");
  return Math.hypot(a.position[0] - b.position[0], a.position[2] - b.position[2]);
}
