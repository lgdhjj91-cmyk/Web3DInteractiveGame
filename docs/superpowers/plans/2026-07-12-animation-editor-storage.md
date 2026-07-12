# Animation, Editor Controls, and Storage Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the real windmill blades and watermill wheel rotate correctly, provide a usable bottom-right object editor with height controls, and add a persistent counted bag that can re-place stored items without charging coins.

**Architecture:** Keep scene-object ownership in `editorStore`, but extract pure transform and inventory transitions into focused helpers so Node tests can exercise behavior without mounting React. Derive rotating model parts from the existing merged GLBs at load time using cloned Three.js geometry and spatial component selection, then render static and rotating groups around explicit hub pivots. Keep X/Z pointer dragging in `SceneItem`, preserving Y, and move selected-object actions into a responsive fixed panel.

**Tech Stack:** React 19, TypeScript 5.8, Zustand 5 persistence, React Three Fiber 9, Drei 10, Three.js 0.179, Vite 8, Node `assert` tests run through the existing Node test convention.

## Global Constraints

- Preserve the existing world drag interaction for placed objects.
- Do not add runtime dependencies.
- Keep the existing persistence key `pastel-plaza-build-layout` and hydrate older saves with an empty bag.
- Shop placement and Copy spend the existing build cost; Bag placement spends zero coins.
- Delete remains permanent; Store is a separate action that increments the bag count.
- Reset Layout resets placed objects but does not erase bag contents.
- Keep edits surgical and preserve unrelated dirty-worktree changes.

---

## File Map

- Create `src/editor/editorOperations.ts`: pure position, height, inventory-count, and object-creation helpers.
- Create `src/editor/editorOperations.test.mjs`: direct behavior tests for height, storage, bag placement, and migration normalization.
- Create `src/components/scene/models/rotatingModelParts.ts`: geometry cloning, connected-component selection, pivot translation, and model-part contracts.
- Create `src/components/scene/models/rotatingModelParts.test.mjs`: pure geometry tests proving static/rotating separation and centered rotation.
- Modify `src/editor/editorStore.ts`: expose bag state and Store/Bag/Height actions while retaining Shop/Copy semantics.
- Modify `src/editor/editorStore.test.mjs`: source-level integration checks for persistence and toolbar behavior.
- Modify `src/world/SceneItem.tsx`: preserve item Y during pointer drag.
- Modify `src/editor/SelectedObjectControls.tsx`: grouped controls, Store, height, Delete confirmation, and Done.
- Modify `src/editor/BuildModeToolbar.tsx`: keep only global build controls at the top and add height keyboard shortcuts.
- Modify `src/editor/AssetLibrary.tsx`: separate Bag and Shop sections and invoke the correct placement path.
- Modify `src/components/scene/models/WorldModels.tsx`: use separated real geometry and remove the procedural water wheel.
- Modify `src/styles.css`: responsive bottom-right panel and Bag/Shop library styling.

---

### Task 1: Pure Editor Operations

**Files:**
- Create: `src/editor/editorOperations.ts`
- Create: `src/editor/editorOperations.test.mjs`

**Interfaces:**
- Consumes: `AssetId`, `AssetDefinition`, `SceneObject`, and `Vec3`.
- Produces: `type StoredItemCounts = Partial<Record<AssetId, number>>`, `adjustHeight(position, direction)`, `normalizeStoredItemCounts(value)`, `storeSceneObject(objects, counts, id)`, and `takeStoredItem(counts, assetId)`.

- [ ] **Step 1: Write failing tests for height and counted storage**

```js
import assert from "node:assert/strict";
import {
  adjustHeight,
  normalizeStoredItemCounts,
  storeSceneObject,
  takeStoredItem,
} from "./editorOperations.ts";

assert.deepEqual(adjustHeight([2, 0.25, 4], 1), [2, 0.5, 4]);
assert.deepEqual(adjustHeight([2, 5, 4], 1), [2, 5, 4]);
assert.deepEqual(adjustHeight([2, -1, 4], -1), [2, -1, 4]);

const object = { id: "one", assetId: "bench", position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1], label: "Bench", metadata: {} };
const stored = storeSceneObject([object], {}, "one");
assert.deepEqual(stored.objects, []);
assert.equal(stored.storedItems.bench, 1);
assert.equal(stored.storedObject?.id, "one");

const taken = takeStoredItem({ bench: 2 }, "bench");
assert.equal(taken.taken, true);
assert.equal(taken.storedItems.bench, 1);
assert.deepEqual(takeStoredItem({}, "bench"), { taken: false, storedItems: {} });
assert.deepEqual(normalizeStoredItemCounts({ bench: 2.8, tree: -4, bad: 9 }), { bench: 2 });
```

- [ ] **Step 2: Run the test and verify RED**

Run: `node --experimental-strip-types src/editor/editorOperations.test.mjs`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `editorOperations.ts`.

- [ ] **Step 3: Implement the minimal pure helpers**

```ts
export const HEIGHT_STEP = 0.25;
export const MIN_HEIGHT = -1;
export const MAX_HEIGHT = 5;

export function adjustHeight(position: Vec3, direction: -1 | 1): Vec3 {
  const y = Math.max(MIN_HEIGHT, Math.min(MAX_HEIGHT, position[1] + direction * HEIGHT_STEP));
  return [position[0], Math.round(y * 1000) / 1000, position[2]];
}

export function normalizeStoredItemCounts(value: unknown): StoredItemCounts {
  if (!value || typeof value !== "object") return {};
  return Object.fromEntries(Object.entries(value).flatMap(([id, count]) =>
    id in assetsById && typeof count === "number" && count > 0 ? [[id, Math.floor(count)]] : []
  )) as StoredItemCounts;
}

export function storeSceneObject(objects: SceneObject[], storedItems: StoredItemCounts, id: string) {
  const storedObject = objects.find((object) => object.id === id);
  if (!storedObject) return { objects, storedItems, storedObject: undefined };
  return {
    objects: objects.filter((object) => object.id !== id),
    storedItems: { ...storedItems, [storedObject.assetId]: (storedItems[storedObject.assetId] ?? 0) + 1 },
    storedObject,
  };
}

export function takeStoredItem(storedItems: StoredItemCounts, assetId: AssetId) {
  const count = storedItems[assetId] ?? 0;
  if (count < 1) return { taken: false as const, storedItems };
  const next = { ...storedItems, [assetId]: count - 1 };
  if (next[assetId] === 0) delete next[assetId];
  return { taken: true as const, storedItems: next };
}
```

- [ ] **Step 4: Run the test and verify GREEN**

Run: `node --experimental-strip-types src/editor/editorOperations.test.mjs`

Expected: exit 0 with no output.

- [ ] **Step 5: Commit**

```bash
git add src/editor/editorOperations.ts src/editor/editorOperations.test.mjs
git commit -m "feat: add editor storage operations"
```

---

### Task 2: Editor Store Bag, Height, and Placement Paths

**Files:**
- Modify: `src/editor/editorStore.ts`
- Modify: `src/editor/editorStore.test.mjs`

**Interfaces:**
- Consumes: Task 1 helpers and existing `spendCoinsForBuild`.
- Produces: state `storedItems`, actions `addStoredObject(assetId, nearPosition)`, `storeSelectedObject()`, and `adjustSelectedObjectHeight(direction)`; existing `addObject` remains the Shop path.

- [ ] **Step 1: Add failing source integration assertions**

```js
const storeSource = readFileSync(new URL("./editorStore.ts", import.meta.url), "utf8");
assert.match(storeSource, /storedItems: StoredItemCounts/);
assert.match(storeSource, /addStoredObject:/);
assert.match(storeSource, /storeSelectedObject:/);
assert.match(storeSource, /adjustSelectedObjectHeight:/);
assert.match(storeSource, /partialize:.*storedItems/s);
assert.match(storeSource, /merge:/);
```

- [ ] **Step 2: Run and verify RED**

Run: `node --experimental-strip-types src/editor/editorStore.test.mjs`

Expected: FAIL because `storedItems` is absent.

- [ ] **Step 3: Add the state and actions with one shared object factory**

Implement `createPlacedObject(assetId, objects, nearPosition)` once and use it from both placement paths. `addObject` spends coins before adding. `addStoredObject` calls `takeStoredItem`, adds only when `taken` is true, never calls `spendCoinsForBuild`, selects the new object, and records `PLACE_ITEM`. `storeSelectedObject` calls `storeSceneObject` and clears selection only on success. `adjustSelectedObjectHeight` maps the selected object's position through `adjustHeight`.

Persist with:

```ts
partialize: (state) => ({ objects: state.objects, storedItems: state.storedItems }),
merge: (persisted, current) => {
  const saved = persisted as Partial<EditorState> | undefined;
  return {
    ...current,
    ...saved,
    objects: Array.isArray(saved?.objects) ? saved.objects : current.objects,
    storedItems: normalizeStoredItemCounts(saved?.storedItems),
  };
},
```

Keep `deleteObject`, `deleteSelectedObject`, and `duplicateSelectedObject` semantics unchanged. Make `resetLayout` preserve `get().storedItems`.

- [ ] **Step 4: Run focused and related tests**

Run: `node --experimental-strip-types src/editor/editorStore.test.mjs; node --experimental-strip-types src/game/questStore.test.mjs`

Expected: both exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/editor/editorStore.ts src/editor/editorStore.test.mjs
git commit -m "feat: persist counted build storage"
```

---

### Task 3: Preserve Height While Dragging

**Files:**
- Modify: `src/world/SceneItem.tsx`
- Create: `src/world/sceneItemPosition.ts`
- Create: `src/world/sceneItemPosition.test.mjs`

**Interfaces:**
- Produces: `positionOnGroundDrag(pointer, offset, currentY): Vec3`.

- [ ] **Step 1: Write the failing drag-position test**

```js
import assert from "node:assert/strict";
import { positionOnGroundDrag } from "./sceneItemPosition.ts";

assert.deepEqual(positionOnGroundDrag([3.1254, 0, -2.3334], [0.5, 0, -0.25], 1.75), [3.625, 1.75, -2.583]);
```

- [ ] **Step 2: Run and verify RED**

Run: `node --experimental-strip-types src/world/sceneItemPosition.test.mjs`

Expected: FAIL with `ERR_MODULE_NOT_FOUND`.

- [ ] **Step 3: Implement and wire the helper**

```ts
export function positionOnGroundDrag(pointer: Vec3, offset: Vec3, currentY: number): Vec3 {
  return [round(pointer[0] + offset[0]), round(currentY), round(pointer[2] + offset[2])];
}
```

In `moveToPointer`, stop assigning `pointerGround.y = 0`. Compute the next position with `item.position[1]`, copy it into the group, and pass the same Vec3 to `updateObjectTransform`.

- [ ] **Step 4: Run the focused tests**

Run: `node --experimental-strip-types src/world/sceneItemPosition.test.mjs; node --experimental-strip-types src/editor/editorOperations.test.mjs`

Expected: both exit 0.

- [ ] **Step 5: Commit**

```bash
git add src/world/SceneItem.tsx src/world/sceneItemPosition.ts src/world/sceneItemPosition.test.mjs
git commit -m "fix: preserve item height while dragging"
```

---

### Task 4: Bottom-Right Editor Controls and Bag Library

**Files:**
- Modify: `src/editor/SelectedObjectControls.tsx`
- Modify: `src/editor/BuildModeToolbar.tsx`
- Modify: `src/editor/AssetLibrary.tsx`
- Modify: `src/editor/editorStore.test.mjs`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: Task 2 store actions and `storedItems`.

- [ ] **Step 1: Add failing UI source checks**

```js
const controlsSource = readFileSync(new URL("./SelectedObjectControls.tsx", import.meta.url), "utf8");
const librarySource = readFileSync(new URL("./AssetLibrary.tsx", import.meta.url), "utf8");
assert.match(controlsSource, />Store</);
assert.match(controlsSource, />Down</);
assert.match(controlsSource, />Up</);
assert.match(controlsSource, /Confirm delete/);
assert.match(librarySource, />Bag</);
assert.match(librarySource, />Shop</);
assert.match(librarySource, /addStoredObject/);
```

- [ ] **Step 2: Run and verify RED**

Run: `node --experimental-strip-types src/editor/editorStore.test.mjs`

Expected: FAIL on the first missing label.

- [ ] **Step 3: Build accessible grouped controls**

Render labelled `.selected-object__group` sections for Rotate, Size, and Height. Render Copy, Store, Delete, and Done in `.selected-object__item-actions`. Store calls `storeSelectedObject`. Delete first changes local `deleteArmed` state and label to `Confirm delete`; a second click deletes. Any non-delete action clears `deleteArmed`.

Add keyboard shortcuts in `BuildModeToolbar`: `R` raises height and `F` lowers height. Keep Q/E and +/- behavior. Remove `SelectedObjectControls` from the internal `.build-toolbar` grid and render it as a sibling within `.build-mode-ui` so fixed positioning is independent of the top bar.

- [ ] **Step 4: Split Bag and Shop placement in Asset Library**

Render a Bag section only when total stored count is greater than zero. Each bag button shows `×N` and calls `addStoredObject(asset.id, playerPosition)`. Render all current assets under Shop with their coin labels and current `addObject` behavior. Use separate feedback: `That item is no longer in your bag.` for a failed bag placement and the existing insufficient-coins copy for Shop.

- [ ] **Step 5: Add responsive CSS**

Set `.selected-object` to `position: fixed; right: 18px; bottom: 18px; width: min(430px, calc(100vw - 36px)); z-index: 7`. Use grid/flex groups, 40px minimum button height, 10px gaps, and distinct neutral Store/destructive Delete colors. Under the touch breakpoint, set `bottom: 136px`; under 540px use full available width and wrapping two-column item actions. Keep the top `.build-toolbar` compact and prevent it from reserving space for selected controls.

- [ ] **Step 6: Run UI integration checks and build**

Run: `node --experimental-strip-types src/editor/editorStore.test.mjs; npm run build`

Expected: test exits 0 and Vite build succeeds without TypeScript errors.

- [ ] **Step 7: Commit**

```bash
git add src/editor/SelectedObjectControls.tsx src/editor/BuildModeToolbar.tsx src/editor/AssetLibrary.tsx src/editor/editorStore.test.mjs src/styles.css
git commit -m "feat: improve build controls and storage bag"
```

---

### Task 5: Separate and Animate Real Model Parts

**Files:**
- Create: `src/components/scene/models/rotatingModelParts.ts`
- Create: `src/components/scene/models/rotatingModelParts.test.mjs`
- Modify: `src/components/scene/models/WorldModels.tsx`

**Interfaces:**
- Produces: `splitGeometryByConnectedVertices(geometry)`, `prepareRotatingPart(geometry, selector, pivot)`, and asset-specific selectors/pivots determined from measured GLB bounds.

- [ ] **Step 1: Write failing synthetic-geometry tests**

Create two disconnected indexed boxes in one `BufferGeometry`. Assert `splitGeometryByConnectedVertices` returns two geometries with disjoint bounds. Call `prepareRotatingPart` with a selector choosing the second component and pivot `[5, 2, 0]`; assert the rotating geometry bounding-box center is approximately `[0, 0, 0]` after translation and static geometry retains the first component.

- [ ] **Step 2: Run and verify RED**

Run: `node --experimental-strip-types src/components/scene/models/rotatingModelParts.test.mjs`

Expected: FAIL with `ERR_MODULE_NOT_FOUND`.

- [ ] **Step 3: Implement geometry separation**

Traverse triangle indices, union vertices sharing a triangle, group triangles by connected root, and emit cloned `BufferGeometry` objects carrying position, normal, uv, color, and index data. `prepareRotatingPart` partitions components through the selector, merges each side with Three's existing `BufferGeometryUtils.mergeGeometries`, translates rotating geometry by the negative pivot, and returns `{ staticGeometry, rotatingGeometry, pivot }`. Dispose derived geometries on unmount.

- [ ] **Step 4: Measure the real GLB component bounds**

Use a temporary development script or browser console to print every connected component's bounding box and triangle count for `windmill.glb` and `watermill.glb`. Record the stable selector thresholds and pivots as named constants in `rotatingModelParts.ts`. Verify the selected windmill component is the full blade assembly and the selected watermill component is the wheel already attached to the building. Remove the temporary instrumentation before committing.

- [ ] **Step 5: Wire the models**

Clone the loaded source mesh geometry/material without mutating Drei's cached GLTF. For windmill, render the prepared blade geometry under a group positioned at its hub and rotate that group around local Z. For watermill, render static building geometry plus the prepared real wheel at its pivot and rotate around the measured local axle. Delete the procedural torus/spoke group completely. Preserve tint and outer placement transforms.

- [ ] **Step 6: Run tests and build**

Run: `node --experimental-strip-types src/components/scene/models/rotatingModelParts.test.mjs; node --experimental-strip-types src/components/scene/worldMotion.test.mjs; npm run build`

Expected: tests exit 0 and build succeeds.

- [ ] **Step 7: Commit**

```bash
git add src/components/scene/models/rotatingModelParts.ts src/components/scene/models/rotatingModelParts.test.mjs src/components/scene/models/WorldModels.tsx
git commit -m "fix: animate real windmill and watermill parts"
```

---

### Task 6: End-to-End Verification

**Files:**
- Modify only if verification reveals an in-scope defect in files already listed above.
- Create QA screenshots under `outputs/qa/` only when useful for comparison; do not commit generated screenshots unless the repository convention requires it.

**Interfaces:**
- Consumes: completed Tasks 1-5.

- [ ] **Step 1: Run every repository test**

Run: `Get-ChildItem -Recurse src -Filter *.test.mjs | ForEach-Object { node --experimental-strip-types $_.FullName; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }`

Expected: exit 0 with no assertion failures.

- [ ] **Step 2: Run production build**

Run: `npm run build`

Expected: TypeScript and Vite complete successfully.

- [ ] **Step 3: Perform desktop visual verification**

At approximately 1440×900: enter Build mode; observe the windmill for two full turns with no hub translation; observe that the watermill has only its original wheel and that wheel rotates in place; select an object and verify the bottom-right controls do not overlap Walk/Build; test rotate, size, height, copy, store, confirmed delete, and done.

- [ ] **Step 4: Verify coin and bag flow**

Record the displayed coin count. Buy one paid item and confirm coins decrease once. Store it and confirm Bag count becomes one. Place it from Bag and confirm the Bag count returns to zero while coins remain unchanged. Delete it through confirmation and confirm it is absent from both scene and Bag after reload.

- [ ] **Step 5: Verify dragging and persistence**

Raise an item, drag it across the ground plane, and confirm its height remains unchanged. Reload and confirm placed transforms and bag counts persist. Trigger Reset Layout and confirm the bag count is preserved.

- [ ] **Step 6: Perform mobile visual verification**

At approximately 390×844: confirm the selected-object panel sits above touch controls, buttons are readable and tappable, Bag and Shop remain scrollable, and the top mode switch remains unobstructed.

- [ ] **Step 7: Inspect the final diff**

Run: `git status --short; git diff --check; git diff --stat`

Expected: no whitespace errors; only planned files and pre-existing unrelated user changes appear.

- [ ] **Step 8: Commit verification-only corrections if Step 7 shows them**

```bash
git add src/editor/editorOperations.ts src/editor/editorStore.ts src/world/SceneItem.tsx src/world/sceneItemPosition.ts src/editor/SelectedObjectControls.tsx src/editor/BuildModeToolbar.tsx src/editor/AssetLibrary.tsx src/components/scene/models/rotatingModelParts.ts src/components/scene/models/WorldModels.tsx src/styles.css
git commit -m "fix: polish build editor interactions"
```
