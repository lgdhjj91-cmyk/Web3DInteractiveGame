import assert from "node:assert/strict";
import { townEditableAssetIds, townLayoutItems } from "../data/townLayout.ts";
import {
  ADMIN_LAYOUT_ASSET_IDS,
  applyAdminLayoutOverrides,
  createAdminSessionMarker,
  createDefaultAdminLayoutContent,
  createPasswordHash,
  getAdminLayoutTransform,
  isAdminPasswordAccepted,
  isAdminSessionUnlocked,
  loadAdminLayoutContent,
  rememberAdminSession,
  resetAdminLayoutTransform,
  saveAdminLayoutTransform,
  saveAdminPassword,
  verifyAdminPassword,
  useAdminLayoutStore,
} from "./adminLayoutStore.ts";
import { AUTHORED_ADMIN_TRANSFORMS } from "../data/authoredAdminTransforms.ts";
import { getInteriorNpcAdminTransform } from "../data/interiorNpcLayout.ts";
import { createLayoutExportJson } from "../components/ui/layoutExport.ts";

const defaults = createDefaultAdminLayoutContent();

assert.equal(useAdminLayoutStore.getState().isMovementUnlocked, false, "Admin movement starts locked");
useAdminLayoutStore.getState().setMovementUnlocked(true);
assert.equal(useAdminLayoutStore.getState().isMovementUnlocked, true, "the selected asset can be explicitly unlocked");
useAdminLayoutStore.getState().selectAsset("camp-collection");
assert.equal(useAdminLayoutStore.getState().isMovementUnlocked, true, "changing selection keeps movement unlocked until manually locked");
useAdminLayoutStore.getState().setDragEnabled(false);
assert.equal(useAdminLayoutStore.getState().isMovementUnlocked, true, "leaving Admin drag mode does not override the manual movement lock");
useAdminLayoutStore.getState().setObjectDragging(true);
assert.equal(useAdminLayoutStore.getState().isObjectDragging, true, "an active object drag is tracked separately from Admin drag mode");
useAdminLayoutStore.getState().setObjectDragging(false);
assert.equal(useAdminLayoutStore.getState().isObjectDragging, false, "ending object drag restores camera orbit availability");
assert.equal(useAdminLayoutStore.getState().isOpen, false, "Admin panel starts closed");
useAdminLayoutStore.getState().setOpen(true);
assert.equal(useAdminLayoutStore.getState().isOpen, true, "Admin panel can be opened");
useAdminLayoutStore.getState().lock();
assert.equal(useAdminLayoutStore.getState().isOpen, false, "Locking the admin panel closes it");

class MemorySessionStorage {
  values = new Map();
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, value); }
  removeItem(key) { this.values.delete(key); }
}

const sessionStorage = new MemorySessionStorage();
const legacyLayoutStorage = new MemorySessionStorage();
legacyLayoutStorage.setItem("pastel-plaza-admin-layout:v2", JSON.stringify({
  passwordHash: null,
  overrides: { "town-tree-1": { position: [-29.195, 0, 10.105], rotationY: -0.35, scaleMultiplier: 1.5 } },
}));
assert.deepEqual(loadAdminLayoutContent(legacyLayoutStorage).overrides, {}, "legacy editor overrides do not stack on the newly baked defaults");
assert.equal(isAdminPasswordAccepted("pastel-town", "pastel-town"), true, "the configured frontend password unlocks Admin");
assert.equal(isAdminPasswordAccepted("wrong", "pastel-town"), false, "a different password is rejected");
assert.equal(isAdminPasswordAccepted("", ""), false, "a missing environment password never unlocks Admin");
assert.equal(isAdminSessionUnlocked(sessionStorage, "pastel-town"), false, "a fresh browser session starts locked");
rememberAdminSession(sessionStorage, "pastel-town");
assert.equal(isAdminSessionUnlocked(sessionStorage, "pastel-town"), true, "successful access lasts for the browser session");
assert.equal(isAdminSessionUnlocked(sessionStorage, "new-password"), false, "changing the configured password invalidates the old session");
assert.equal([...sessionStorage.values.values()].includes("pastel-town"), false, "the raw password is never cached");
assert.equal(createAdminSessionMarker("pastel-town"), createAdminSessionMarker("pastel-town"), "session markers are stable");

assert.ok(townEditableAssetIds.every((assetId) => ADMIN_LAYOUT_ASSET_IDS.includes(assetId)), "every static town asset is eligible for admin editing");
assert.ok(ADMIN_LAYOUT_ASSET_IDS.includes("market-stall-red"), "market props can be edited without paying coins");
assert.ok(ADMIN_LAYOUT_ASSET_IDS.includes("room-whiteboard"), "the room whiteboard is admin editable");
assert.ok(ADMIN_LAYOUT_ASSET_IDS.includes("room-wall-frame-left"), "the left wall frame is admin editable");
assert.ok(ADMIN_LAYOUT_ASSET_IDS.includes("room-wall-frame-right"), "the right wall frame is admin editable");
assert.ok(ADMIN_LAYOUT_ASSET_IDS.includes("room-photo-frame"), "the photo frame is admin editable");
assert.ok(ADMIN_LAYOUT_ASSET_IDS.includes("main-town-police"), "the Main Town police NPC is admin editable");
assert.ok(ADMIN_LAYOUT_ASSET_IDS.includes("main-town-business-man"), "the Main Town business NPC is admin editable");
assert.ok(ADMIN_LAYOUT_ASSET_IDS.includes("coffee-shop-chef"), "the Coffee Shop chef NPC is admin editable");
assert.ok(ADMIN_LAYOUT_ASSET_IDS.includes("flower-shop-farmer"), "the Flower Shop farmer NPC is admin editable");
assert.ok(ADMIN_LAYOUT_ASSET_IDS.includes("music-shop-streamer"), "the Music Shop streamer NPC is admin editable");
for (const exitId of ["room-exit", "tent-exit", "camp-exit", "coffee-shop-exit", "flower-shop-exit", "music-shop-exit"]) {
  assert.ok(ADMIN_LAYOUT_ASSET_IDS.includes(exitId), `${exitId} is admin editable`);
}
assert.deepEqual(
  getInteriorNpcAdminTransform("music-shop-streamer", {}),
  { position: [1, 0.2, -0.5], rotationY: Math.PI / 4, scaleMultiplier: 1.6 },
  "Streamer uses the approved Admin defaults",
);
assert.equal(ADMIN_LAYOUT_ASSET_IDS.includes("camp-cow"), false, "roaming animals retain their gameplay behavior");
assert.equal(ADMIN_LAYOUT_ASSET_IDS.includes("camp-chicken"), false, "the roaming chicken retains its gameplay behavior");
assert.ok(ADMIN_LAYOUT_ASSET_IDS.includes("street-coffee-shop"), "new street buildings are editable without paying coins");
assert.ok(ADMIN_LAYOUT_ASSET_IDS.includes("rail-station"), "the train station is editable without paying coins");
assert.ok(ADMIN_LAYOUT_ASSET_IDS.includes("sky-balloon-blue"), "hot-air balloons are editable without paying coins");
assert.equal(defaults.passwordHash, null, "a new browser starts with no admin password");
assert.deepEqual(defaults.overrides, {}, "a new browser keeps the authored town layout");

const protectedContent = saveAdminPassword(defaults, "  pastel-town  ");
assert.notEqual(protectedContent.passwordHash, "pastel-town", "the local lock does not keep the raw password");
assert.equal(verifyAdminPassword(protectedContent, "pastel-town"), true, "the chosen password unlocks the editor");
assert.equal(verifyAdminPassword(protectedContent, "wrong-password"), false, "a different password remains locked out");
assert.equal(createPasswordHash("pastel-town"), protectedContent.passwordHash, "password hashing is stable");

const movedNature = saveAdminLayoutTransform(protectedContent, "camp-nature-island", {
  position: [-41.5, -4.2, 48],
  rotationY: 2.6,
  scaleMultiplier: 1.15,
});
const resolvedItems = applyAdminLayoutOverrides(townLayoutItems, movedNature.overrides);
const nature = resolvedItems.find((item) => item.id === "camp-nature-island");

assert.deepEqual(nature?.position, [-41.5, -4.2, 48], "the nature position can be edited locally");
assert.deepEqual(nature?.rotation, [0, 2.6, 0], "the nature turn can be edited locally");
assert.ok(nature?.scale.every((value) => Math.abs(value - 12.88) < 0.0001), "size scales from the authored asset scale");

const collabShopTransform = getAdminLayoutTransform("market-collab-shop", {});
const collabShopCollider = {
  mode: "block",
  width: 5.2,
  depth: 3.4,
  height: 3.8,
  offset: [0.4, 0.1, -0.6],
  rampDirection: -1,
};
const adjustedCollabShop = saveAdminLayoutTransform(protectedContent, "market-collab-shop", {
  ...collabShopTransform,
  gameplayCollider: collabShopCollider,
});
const adjustedCollabShopItem = applyAdminLayoutOverrides(townLayoutItems, adjustedCollabShop.overrides)
  .find((item) => item.id === "market-collab-shop");
const exportedCollabShop = JSON.parse(createLayoutExportJson([], adjustedCollabShop.overrides));

assert.deepEqual(adjustedCollabShopItem?.metadata?.gameplayCollider, collabShopCollider, "a Town asset collision override reaches the runtime layout");
assert.deepEqual(exportedCollabShop.adminOverrides["market-collab-shop"].gameplayCollider, collabShopCollider, "a Town asset collision override is included in the layout JSON export");

const resetNature = resetAdminLayoutTransform(movedNature, "camp-nature-island");
assert.deepEqual(resetNature.overrides, {}, "reset removes only the selected asset override");
assert.deepEqual(
  applyAdminLayoutOverrides(townLayoutItems, resetNature.overrides).find((item) => item.id === "camp-nature-island")?.position,
  townLayoutItems.find((item) => item.id === "camp-nature-island")?.position,
  "reset returns the asset to its authored transform"
);

const defaultCamp = townLayoutItems.find((item) => item.id === "camp-collection");
const defaultNature = townLayoutItems.find((item) => item.id === "camp-nature-island");
const defaultBarn = townLayoutItems.find((item) => item.id === "camp-barn");

assert.deepEqual(defaultCamp?.position, [-38.505, -0.83, 7.137], "camp reset defaults match the approved admin values");
assert.deepEqual(defaultNature?.position, [-39.7, -7.815, 49], "nature reset defaults match the approved admin values");
assert.deepEqual(defaultBarn?.position, [-35.9, 0.1, 35.5], "barn reset defaults match the approved admin values");
assert.equal(Number(((defaultCamp?.rotation[1] ?? 0) * 180 / Math.PI).toFixed(3)), -244.992, "camp rotation matches the approved value");
assert.equal(Number(((defaultNature?.rotation[1] ?? 0) * 180 / Math.PI).toFixed(3)), 191.941, "nature rotation matches the approved value");
assert.equal(Number(((defaultBarn?.rotation[1] ?? 0) * 180 / Math.PI).toFixed(3)), 478.949, "barn rotation matches the approved value");

const whiteboardTransform = {
  position: [-2.5, 1.9, -2.3],
  rotationY: 0.1,
  scaleMultiplier: 1.2,
};
const movedWhiteboard = saveAdminLayoutTransform(protectedContent, "room-whiteboard", whiteboardTransform);
whiteboardTransform.position[0] = 99;
assert.deepEqual(movedWhiteboard.overrides["room-whiteboard"]?.position, [-2.5, 1.9, -2.3], "saved room transforms are cloned");
assert.deepEqual(resetAdminLayoutTransform(movedWhiteboard, "room-whiteboard").overrides, {}, "room overrides reset independently");

const invalidWhiteboard = saveAdminLayoutTransform(protectedContent, "room-whiteboard", {
  position: [-2.5, 1.9, -2.3],
  rotationY: 0,
  scaleMultiplier: 0,
});
assert.equal(invalidWhiteboard, protectedContent, "zero-size room transforms are rejected");

const defaultPolice = getAdminLayoutTransform("main-town-police", {});
assert.deepEqual(defaultPolice, { position: [2.06, 0.48, -5.74], rotationY: 0, scaleMultiplier: 1 }, "Police Reset restores the approved Admin transform");
const defaultBusinessMan = getAdminLayoutTransform("main-town-business-man", {});
assert.deepEqual(defaultBusinessMan, { position: [-1, 0.4, 5], rotationY: Math.PI / 2, scaleMultiplier: 1 }, "Business Man Reset restores the approved Admin transform");
const movedPolice = saveAdminLayoutTransform(protectedContent, "main-town-police", {
  position: [-1.2, 0.18, -3.1],
  rotationY: 2.5,
  scaleMultiplier: 1.1,
});
assert.deepEqual(
  getAdminLayoutTransform("main-town-police", movedPolice.overrides),
  { position: [-1.2, 0.18, -3.1], rotationY: 2.5, scaleMultiplier: 1.1 },
  "saved NPC transforms resolve through the existing Admin layout store",
);

for (const [assetId, transform] of Object.entries(AUTHORED_ADMIN_TRANSFORMS)) {
  const authored = getAdminLayoutTransform(assetId, {});
  assert.deepEqual(authored.position, transform.position, `${assetId} reset position is baked`);
  assert.equal(authored.rotationY, transform.rotationY, `${assetId} reset rotation is baked`);
  assert.equal(authored.scaleMultiplier, 1, `${assetId} reset size uses the baked authored scale`);
}
