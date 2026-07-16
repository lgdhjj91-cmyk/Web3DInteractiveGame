# Town Performance and Camping Optimization Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remove dynamic-light shader stalls and per-frame React allocation work, preserve photo capture without a permanent drawing buffer, and reduce the camping GLB to at most 25 compatible primitives.

**Architecture:** Frame-loop consumers share a mutable player-position snapshot and memoized spatial arrays rather than publishing transient movement through Zustand. Visual feedback uses shader-stable emissive/basic geometry, while photo mode requests one synchronous render before copying the canvas. A Node-only Three.js script bakes the static camping scene and merges geometry only when material and buffer layouts are compatible.

**Tech Stack:** React 19, React Three Fiber 9, Drei 10, Three.js 0.179, Zustand 5, Node 22 type stripping, Vite 8.

## Global Constraints

- Keep `dpr={[1, 1.75]}` unchanged.
- Keep `public/models/nature.glb` byte-for-byte unchanged.
- Do not add an application runtime dependency.
- Preserve current movement, editor placement, collection, quest, scene-transition, and photo-frame behavior.
- Preserve all existing user changes in the dirty worktree.

---

### Task 1: Runtime Player Position and Spatial Caches

**Files:**
- Create: `src/game/runtimePlayerPosition.ts`
- Create: `src/game/runtimePlayerPosition.test.mjs`
- Modify: `src/components/scene/Player.tsx`
- Modify: `src/components/scene/DailyCoins.tsx`
- Modify: `src/components/scene/HiddenStars.tsx`
- Modify: `src/components/ui/AdminLayoutPanel.tsx`
- Modify: `src/editor/AssetLibrary.tsx`

**Interfaces:**
- Produces: `getRuntimePlayerPosition(): readonly [number, number, number]`
- Produces: `setRuntimePlayerPosition(x: number, y: number, z: number): void`
- Consumes: cached `Hotspot[]` and `TownVisitArea[]` inside `Player`.

- [ ] **Step 1: Write the failing runtime-position test**

```js
import assert from "node:assert/strict";
import { getRuntimePlayerPosition, setRuntimePlayerPosition } from "./runtimePlayerPosition.ts";

const reference = getRuntimePlayerPosition();
setRuntimePlayerPosition(2.5, 1.25, -4);
assert.strictEqual(getRuntimePlayerPosition(), reference);
assert.deepEqual([...getRuntimePlayerPosition()], [2.5, 1.25, -4]);
```

- [ ] **Step 2: Run the test and verify RED**

Run: `node --experimental-strip-types src/game/runtimePlayerPosition.test.mjs`

Expected: FAIL because `runtimePlayerPosition.ts` does not exist.

- [ ] **Step 3: Implement the mutable snapshot**

```ts
import type { Vec3 } from "../types";

const runtimePlayerPosition: Vec3 = [0, 0, 3.6];

export function getRuntimePlayerPosition() {
  return runtimePlayerPosition as readonly [number, number, number];
}

export function setRuntimePlayerPosition(x: number, y: number, z: number) {
  runtimePlayerPosition[0] = x;
  runtimePlayerPosition[1] = y;
  runtimePlayerPosition[2] = z;
}
```

- [ ] **Step 4: Replace per-frame Zustand publication and consumers**

In `Player`, remove the `setPlayerPosition` selector and call `setRuntimePlayerPosition(group.position.x, group.position.y, group.position.z)` after movement. Subscribe once to `content.overrides`, then memoize `getHotspotsForScene(activeScene, townOverrides)` and `activeScene === "town" ? getTownVisitAreas(townOverrides) : []`. Pass cached visit areas to `recordLocationVisits` and iterate cached hotspots in `useFrame`.

In coins and stars, read `getRuntimePlayerPosition()`. In Admin and Asset Library click handlers, obtain a copied tuple from the runtime snapshot only when adding an item.

- [ ] **Step 5: Verify GREEN**

Run: `node --experimental-strip-types src/game/runtimePlayerPosition.test.mjs`

Expected: PASS.

Run: `rg -n "setPlayerPosition\(" src/components/scene/Player.tsx`

Expected: no matches.

---

### Task 2: Shader-Stable Feedback and Nearby Labels

**Files:**
- Create: `src/components/scene/worldLabelVisibility.ts`
- Create: `src/components/scene/worldLabelVisibility.test.mjs`
- Create: `src/game/worldPerformanceContracts.test.mjs`
- Modify: `src/components/scene/DailyCoins.tsx`
- Modify: `src/components/scene/HiddenStars.tsx`
- Modify: `src/components/scene/HotspotMarkers.tsx`
- Modify: `src/components/scene/PlazaWorld.tsx`
- Modify: `src/world/InteractiveObjectWrapper.tsx`

**Interfaces:**
- Produces: `shouldShowWorldLabel(distance: number, radius: number): boolean`.
- Consumes: existing `isNear` hotspot state and hidden-star distance.

- [ ] **Step 1: Write failing label and lighting tests**

```js
import assert from "node:assert/strict";
import { shouldShowWorldLabel } from "./worldLabelVisibility.ts";

assert.equal(shouldShowWorldLabel(3, 4), true);
assert.equal(shouldShowWorldLabel(4, 4), true);
assert.equal(shouldShowWorldLabel(4.01, 4), false);
assert.equal(shouldShowWorldLabel(Number.NaN, 4), false);
```

`worldPerformanceContracts.test.mjs` will read `DailyCoins.tsx`, `HiddenStars.tsx`, and `InteractiveObjectWrapper.tsx` and assert that none contains `<pointLight`.

- [ ] **Step 2: Run both tests and verify RED**

Run: `node --experimental-strip-types src/components/scene/worldLabelVisibility.test.mjs`

Expected: FAIL because the helper does not exist.

Run: `node --experimental-strip-types src/game/worldPerformanceContracts.test.mjs`

Expected: FAIL because the three point lights still exist.

- [ ] **Step 3: Implement shader-stable feedback**

Remove the coin and star point lights. Remove the conditional hover point light and retain `InteractiveObjectWrapper`'s damped scale feedback. Keep the existing coin transparent sphere/ring and star emissive mesh/ring.

Implement:

```ts
export function shouldShowWorldLabel(distance: number, radius: number) {
  return Number.isFinite(distance) && Number.isFinite(radius) && radius >= 0 && distance <= radius;
}
```

Render hotspot and animal `Html` only when `isNear`. Hidden stars track threshold crossings in a ref/state pair and render their `Html` only within 4 world units; do not set state when the near/far boolean is unchanged.

- [ ] **Step 4: Verify GREEN**

Run both test commands from Step 2.

Expected: PASS for both.

---

### Task 3: One-Shot Photo Rendering

**Files:**
- Create: `src/utils/gameFrameCapture.ts`
- Create: `src/utils/gameFrameCapture.test.mjs`
- Modify: `src/components/GameCanvas.tsx`
- Modify: `src/ui/PhotoModeOverlay.tsx`

**Interfaces:**
- Produces: `registerGameFrameRenderer(render: () => void): () => void`.
- Produces: `renderGameFrameForCapture(): boolean`.
- Consumes: React Three Fiber `gl`, `scene`, and `camera`.

- [ ] **Step 1: Write the failing bridge test**

```js
import assert from "node:assert/strict";
import { registerGameFrameRenderer, renderGameFrameForCapture } from "./gameFrameCapture.ts";

assert.equal(renderGameFrameForCapture(), false);
let renders = 0;
const unregister = registerGameFrameRenderer(() => { renders += 1; });
assert.equal(renderGameFrameForCapture(), true);
assert.equal(renders, 1);
unregister();
assert.equal(renderGameFrameForCapture(), false);
```

- [ ] **Step 2: Run the test and verify RED**

Run: `node --experimental-strip-types src/utils/gameFrameCapture.test.mjs`

Expected: FAIL because `gameFrameCapture.ts` does not exist.

- [ ] **Step 3: Implement bridge and Canvas registration**

Store one module-level callback. Registration returns an unsubscribe function that clears only the callback it registered. Add a `CaptureFrameBridge` child inside Canvas; use `useThree()` and `useEffect()` to register `() => gl.render(scene, camera)`.

Remove `preserveDrawingBuffer: true` while leaving DPR, antialiasing, and power preference unchanged. In `PhotoModeOverlay.takePhoto`, call `renderGameFrameForCapture()` immediately before `captureScreenshot(canvas, frame)` and show the existing error state if no renderer is registered.

- [ ] **Step 4: Verify GREEN**

Run: `node --experimental-strip-types src/utils/gameFrameCapture.test.mjs`

Expected: PASS.

Run: `rg -n "preserveDrawingBuffer" src/components/GameCanvas.tsx`

Expected: no matches.

---

### Task 4: Camping GLB Static Merge

**Files:**
- Create: `scripts/optimizeCampingModel.mjs`
- Create: `scripts/optimizeCampingModel.test.mjs`
- Modify: `package.json`
- Modify: `public/models/camping-collection.glb`

**Interfaces:**
- Produces: `geometryCompatibilityKey(mesh)` for deterministic merge grouping.
- Produces CLI: `npm run optimize:camping`.
- Consumes existing `three`, `GLTFLoader`, `GLTFExporter`, and `BufferGeometryUtils` modules.

- [ ] **Step 1: Write the failing optimizer unit test**

Create two box meshes sharing a material, apply different static transforms, assert that the optimizer groups them together, bakes their matrices, and produces one merged geometry with the combined triangle count. Create a third mesh with a different material and assert that it remains a separate group.

- [ ] **Step 2: Run the test and verify RED**

Run: `node scripts/optimizeCampingModel.test.mjs`

Expected: FAIL because the optimizer module does not exist.

- [ ] **Step 3: Implement the Node-only optimizer**

Load the source GLB with `GLTFLoader.parse`, call `updateMatrixWorld(true)`, clone and bake each mesh's world transform, and group geometries by material identity plus index/attribute layout. Merge each compatible group using `mergeGeometries`. Export a binary GLB with `GLTFExporter`. Preserve material properties and use an identity root transform.

Reject skinned meshes, morph targets, animations, textures, non-triangle draw modes, or an output exceeding 25 rendered primitives. Print before/after primitives, triangles, materials, and bounds.

Add:

```json
"optimize:camping": "node scripts/optimizeCampingModel.mjs public/models/camping-collection.glb"
```

- [ ] **Step 4: Verify the optimizer unit test GREEN**

Run: `node scripts/optimizeCampingModel.test.mjs`

Expected: PASS.

- [ ] **Step 5: Optimize the camping asset and validate contracts**

Run: `npm run optimize:camping`

Expected: output contains `263 -> <=25 primitives`, unchanged triangle count, 18 or fewer materials, and equivalent bounds within `0.001` world units per axis.

Run the GLB contract test from Task 2, extended to assert that camping has at most 25 primitives and that the SHA-256 of `nature.glb` matches the pre-change hash captured before optimization.

Expected: PASS.

---

### Task 5: Full Verification and Rendered Regression Check

**Files:**
- Verify only; do not add committed screenshots or traces.

**Interfaces:**
- Consumes all prior task outputs.

- [ ] **Step 1: Run all Node tests**

Run every `*.test.mjs` file under `src` and `scripts` with Node type stripping for `src` tests.

Expected: zero failures.

- [ ] **Step 2: Run the production build**

Run: `npm run build`

Expected: exit code 0; the existing bundle-size warning is acceptable.

- [ ] **Step 3: Validate rendered flows**

Start Vite on `http://127.0.0.1:5173/`. Test town load, movement, two coin pickups, a hidden-star pickup, near/far hotspot labels, animal labels, hover scale feedback, photo mode capture, and camping appearance.

Expected: no application console errors, nonblank captured photo, no collection long task dominated by `getProgramInfoLog`, and camping appearance/placement matching the pre-change reference.

- [ ] **Step 4: Confirm protected assets/settings**

Run: `git diff -- src/components/GameCanvas.tsx public/models/nature.glb` and inspect it.

Expected: DPR remains `[1, 1.75]`; `nature.glb` has no diff; `preserveDrawingBuffer` is absent.
