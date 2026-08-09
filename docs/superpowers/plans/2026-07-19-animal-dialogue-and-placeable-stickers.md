# Animal Dialogue and Placeable Stickers Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make all five barn animals reliably interactive while roaming and let players place each collected sticker once on persistent world surfaces.

**Architecture:** Roaming animals publish live positions and stay inside a shared elliptical habitat; player hotspot resolution substitutes those live positions for animal hotspots. Sticker collection remains ownership data, while a separate Zustand placement store owns surface transforms and placement-mode state; a Three.js controller raycasts scenery and a renderer displays thin textured planes.

**Tech Stack:** React 19, React Three Fiber 9, Three.js 0.179, Zustand 5, TypeScript 5.8, Node strip-types assertion tests, Vite.

## Global Constraints

- Preserve exactly one owned copy of each collected sticker: available in the bag or placed in one scene.
- Surface stickers are 2D textured planes, not custom 3D models.
- Persist placements locally and keep existing collection/friendship saves compatible.
- Keep animals inside the barn/nature habitat while increasing their roaming area.
- Do not overwrite unrelated existing worktree changes.

---

### Task 1: Live Animal Positions and Habitat-Bounded Roaming

**Files:**
- Create: `src/game/runtimeAnimalPositions.ts`
- Create: `src/game/runtimeAnimalPositions.test.mjs`
- Modify: `src/components/scene/animalWander.ts`
- Modify: `src/components/scene/animalWander.test.mjs`
- Modify: `src/components/scene/PlazaWorld.tsx`
- Modify: `src/components/scene/Player.tsx`

**Interfaces:**
- Produces: `setRuntimeAnimalPosition(id, x, y, z)`, `removeRuntimeAnimalPosition(id)`, and `getRuntimeAnimalPosition(id)`.
- Produces: `AnimalHabitat { center, radiusX, radiusZ }`, `chooseAnimalWanderTargetInHabitat`, and habitat-clamped `updateAnimalWander`.
- Consumes: animal hotspot IDs from `TownLayoutItem.hotspotId`.

- [ ] **Step 1: Write failing unit tests**

Add assertions that runtime positions round-trip and unregister, every deterministic habitat target satisfies `((x-cx)/rx)^2 + ((z-cz)/rz)^2 <= 1`, and movement never leaves that ellipse.

- [ ] **Step 2: Verify RED**

Run: `node --experimental-strip-types src/game/runtimeAnimalPositions.test.mjs; node --experimental-strip-types src/components/scene/animalWander.test.mjs`

Expected: FAIL because the runtime registry and habitat API do not exist.

- [ ] **Step 3: Implement the minimal registry and ellipse math**

Use a module-local `Map<string, Vec3>` and return copied tuples. Generate ellipse targets with `x = center.x + cos(angle) * radiusX * distance` and `z = center.z + sin(angle) * radiusZ * distance`; clamp normalized coordinates back to the ellipse boundary.

- [ ] **Step 4: Connect rendering and proximity**

In `WanderingAnimal`, publish the group position every frame and unregister on unmount. Use one shared barn habitat centered near the barn with radii large enough to cover the surrounding meadow. In `Player`, replace an animal hotspot's authored position with `getRuntimeAnimalPosition(hotspot.id)` before distance calculation.

- [ ] **Step 5: Verify GREEN**

Run the two commands from Step 2 and `node --experimental-strip-types src/data/townLayout.test.mjs`.

Expected: all exit 0.

### Task 2: Chicken Dialogue, Friendship, and Completable Quest

**Files:**
- Modify: `src/data/npcAnimals.ts`
- Modify: `src/data/hotspots.ts`
- Modify: `src/data/questDefinitions.ts`
- Modify: `src/game/npcFriendshipStore.test.mjs`
- Modify: `src/game/questStore.test.mjs`
- Modify: `src/game/extraWorldContracts.test.mjs`

**Interfaces:**
- Produces: NPC ID `animal-chicken` and quest ID `chicken-check-in` filtered by `metadata.id`.
- Consumes: existing `TALK_TO_ANIMAL` events emitted by `talkToNpc`.

- [ ] **Step 1: Write failing coverage and behavior tests**

Assert that each roaming layout animal has both an NPC definition and animal hotspot. Add a quest-state fixture selecting `chicken-check-in`; talking to cow must leave it at 0 and talking to chicken must advance it to 1.

- [ ] **Step 2: Verify RED**

Run: `node --experimental-strip-types src/game/questStore.test.mjs; node --experimental-strip-types src/game/extraWorldContracts.test.mjs`

Expected: FAIL because chicken NPC/hotspot and the filtered quest are absent.

- [ ] **Step 3: Add chicken content and quest**

Add a named chicken with default/daily/friendship dialogue and a level-3 sticker reward; add its hotspot using `townPosition("animal-chicken")`; add `Chicken Check-In` with target 1 and metadata `{ id: "animal-chicken" }`.

- [ ] **Step 4: Verify GREEN**

Run the commands from Step 2 plus `node --experimental-strip-types src/game/npcFriendshipStore.test.mjs`.

Expected: all exit 0.

### Task 3: Single-Copy Sticker Placement Store

**Files:**
- Create: `src/game/stickerPlacementStore.ts`
- Create: `src/game/stickerPlacementStore.test.mjs`
- Modify: `src/data/questDefinitions.ts`
- Modify: `src/game/questStore.test.mjs`

**Interfaces:**
- Produces: `StickerPlacement { id, stickerId, sceneId, position, quaternion, rotation, scale }`.
- Produces: pure functions `placeStickerForState`, `removeStickerForState`, `updateStickerPlacementForState`, `loadStickerPlacementState`, and `saveStickerPlacementState`.
- Produces store actions `beginPlacement`, `cancelPlacement`, `placeSticker`, `selectPlacement`, `removePlacement`, `rotatePlacement`, `scalePlacement`, and `movePlacement`.

- [ ] **Step 1: Write failing ownership and persistence tests**

Test that a sticker can be placed once, a second placement is rejected, peeling returns it to availability, transforms update without duplication, malformed/unknown/duplicate saved entries are discarded, and valid records round-trip through a memory storage.

- [ ] **Step 2: Write the failing quest test**

Add `PLACE_STICKER` to `QuestEventType`, define `Sticker Stylist`, select it in a fixture, and assert only a successful `recordQuestEventForState(..., { type: "PLACE_STICKER" })` completes it.

- [ ] **Step 3: Verify RED**

Run: `node --experimental-strip-types src/game/stickerPlacementStore.test.mjs; node --experimental-strip-types src/game/questStore.test.mjs`

Expected: FAIL because placement state and the event do not exist.

- [ ] **Step 4: Implement normalized persistent state**

Use storage key `pastel-plaza-sticker-placements:v1`. Validate sticker IDs, scene IDs, finite tuples, scale limits, and uniqueness by sticker ID. Record `PLACE_STICKER` only after the store accepts a new placement, not after move/rotate/scale.

- [ ] **Step 5: Verify GREEN**

Run the commands from Step 3.

Expected: all exit 0.

### Task 4: World Raycast Placement and Placed Sticker Rendering

**Files:**
- Create: `src/components/scene/StickerPlacementController.tsx`
- Create: `src/components/scene/PlacedStickerLayer.tsx`
- Create: `src/game/stickerPlacementMath.ts`
- Create: `src/game/stickerPlacementMath.test.mjs`
- Modify: `src/components/GameCanvas.tsx`
- Modify: `src/components/scene/Player.tsx`
- Modify: `src/components/scene/PlazaWorld.tsx`

**Interfaces:**
- Produces: `createSurfacePlacement(hitPoint, worldNormal)` returning an offset position and quaternion that rotates plane normal `+Z` onto the surface normal.
- Consumes: placement store active sticker/move request and collected sticker definitions.

- [ ] **Step 1: Write failing transform tests**

Assert that ground normal `[0,1,0]` offsets upward and rotates the plane flat, wall normal `[1,0,0]` offsets outward and rotates the plane vertical, and all returned tuple values are finite.

- [ ] **Step 2: Verify RED**

Run: `node --experimental-strip-types src/game/stickerPlacementMath.test.mjs`

Expected: FAIL because `createSurfacePlacement` does not exist.

- [ ] **Step 3: Implement surface transform math**

Use Three.js `Quaternion.setFromUnitVectors(new Vector3(0,0,1), normal.normalize())` and add a small normal offset to avoid z-fighting.

- [ ] **Step 4: Implement controller and renderer**

Register a pointer handler on `gl.domElement`, raycast the active scene, ignore player/animal/sticker helpers, and commit the nearest valid scenery hit. Render scene-matching placements as transparent `planeGeometry` meshes with `useTexture(imageSrc)`, surface quaternion, rotation, scale, and a click handler that selects the placement.

- [ ] **Step 5: Mark non-scenery groups**

Set `userData.ignoreStickerPlacement` on the player, roaming animals, and placement helpers; walk ancestor objects when filtering raycast results.

- [ ] **Step 6: Verify GREEN**

Run the command from Step 2 and `npm run build`.

Expected: tests pass and build exits 0.

### Task 5: Bag Actions and Placement Controls

**Files:**
- Modify: `src/ui/StickerAlbum.tsx`
- Create: `src/ui/StickerPlacementHud.tsx`
- Modify: `src/App.tsx`
- Modify: `src/styles.css`
- Modify: `src/ui/stickerAlbumContracts.test.mjs`
- Create: `src/ui/stickerPlacementContracts.test.mjs`

**Interfaces:**
- Consumes: placement actions from `useStickerPlacementStore` and `closeModal` from `useGameStore`.
- Produces: player-visible bag states `Place`, `Placed`, and locked; placement HUD actions Cancel, Rotate, Smaller, Larger, Move, and Return to bag.

- [ ] **Step 1: Write failing UI contract tests**

Assert the album checks placement ownership, starts placement only for collected available stickers, closes the modal after Place, and the HUD exposes cancellation plus edit/peel controls with mobile-safe CSS.

- [ ] **Step 2: Verify RED**

Run: `node src/ui/stickerAlbumContracts.test.mjs; node src/ui/stickerPlacementContracts.test.mjs`

Expected: FAIL because bag actions and HUD are missing.

- [ ] **Step 3: Add album actions and HUD**

Keep admin preview visual-only. Place buttons must require actual collection ownership. Show the HUD whenever placement/move mode or a placed sticker selection is active, clamp scale adjustments, and use clear copy for invalid/cancelled actions.

- [ ] **Step 4: Verify GREEN**

Run the commands from Step 2 and `npm run build`.

Expected: tests pass and build exits 0.

### Task 6: Generated Barnyard Magic Sticker Set

**Files:**
- Create: `public/stickers/sticker-special-leaf-crown.webp`
- Create: `public/stickers/sticker-special-plaza-seal.webp`
- Create: `public/stickers/sticker-special-barn-badge.webp`
- Create: `public/stickers/sticker-special-starlight-ribbon.webp`
- Modify: `src/data/stickerDefinitions.ts`
- Modify: `src/data/stickerDefinitions.test.mjs`
- Modify: `src/game/stickerCollectionStore.test.mjs`

**Interfaces:**
- Produces: set ID `special` with four definitions unlocked by `COMPLETE_SET` for nature, town, animal, and rare.
- Consumes: existing recursive set-completion collection behavior.

- [ ] **Step 1: Write failing reachability tests**

Assert set sizes `[6,6,6,3,4]`, unique IDs/images, each special sticker has one different existing-set completion source, and collecting every non-special sticker eventually completes Special without a circular requirement.

- [ ] **Step 2: Verify RED**

Run: `node --experimental-strip-types src/data/stickerDefinitions.test.mjs; node --experimental-strip-types src/game/stickerCollectionStore.test.mjs`

Expected: FAIL because the Special set does not exist.

- [ ] **Step 3: Generate and prepare artwork**

Use the image generation skill for a cohesive pastel transparent sticker sheet containing a leaf crown, plaza seal, barn badge, and starlight ribbon. Export the four named WebP assets with transparent backgrounds and inspect a contact sheet.

- [ ] **Step 4: Add definitions and completion reward**

Extend `StickerSetId` with `special`, add `Barnyard Magic` with a coin reward, and add the four definitions with non-circular `COMPLETE_SET` sources.

- [ ] **Step 5: Verify GREEN**

Run the commands from Step 2.

Expected: all exit 0.

### Task 7: Full Verification and Browser Smoke Test

**Files:**
- Modify only files needed for defects proven by this task's tests.

- [ ] **Step 1: Run all repository assertion tests**

Run every tracked `*.test.mjs` with Node, using `--experimental-strip-types` for tests that import TypeScript.

Expected: every test exits 0.

- [ ] **Step 2: Run production build**

Run: `npm run build`

Expected: TypeScript and Vite exit 0 with no build errors.

- [ ] **Step 3: Browser smoke test**

Start Vite and verify: all five animals roam inside the barn habitat; bubbles follow visible animals; chicken dialogue advances friendship and its selected quest; a collected sticker can be placed on ground and a building, survives reload, cannot duplicate, can be edited, and returns to the bag after peeling.

- [ ] **Step 4: Inspect generated artwork**

Confirm all four Barnyard Magic assets load with transparent edges, readable silhouettes, and no accidental sheet background.

- [ ] **Step 5: Review diff scope**

Run: `git status --short` and `git diff --check`.

Expected: no whitespace errors and no unrelated user changes modified by this feature.
