# Room Layout Admin Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the room whiteboard and all three frames adjustable through Admin controls, keep their hotspots synchronized, and move the usable exit left.

**Architecture:** A focused `roomLayout` module owns authored room transforms and resolves admin overrides. The existing admin store accepts both town and room asset IDs, while `RoomWorld`, room hotspots, and the Admin panel consume the shared definitions so visuals and interactions cannot drift apart.

**Tech Stack:** React 19, TypeScript 5.8, Zustand 5, React Three Fiber 9, Node assert tests, Vite 8

## Global Constraints

- Preserve the existing admin password and browser-local persistence.
- Expose only X, Y/height, Z, turn, and uniform size for the four requested room decorations.
- Keep the exit visual and interaction hotspot on one shared authored position inside room movement bounds.
- Do not add physics, drag handles, non-uniform scaling, dependencies, or unrelated refactors.

---

### Task 1: Shared Room Layout Definitions

**Files:**
- Create: `src/data/roomLayout.ts`
- Create: `src/data/roomLayout.test.mjs`

**Interfaces:**
- Produces: `ROOM_EDITABLE_ASSET_IDS`, `RoomEditableAssetId`, `roomEditableAssets`, `roomLayoutItems`, `roomExitPosition`, `getRoomLayoutTransform(assetId, overrides)`, and `applyRoomLayoutOverrides(items, overrides)`.
- Uses: existing `Vec3` and `AdminLayoutTransform` shapes without importing the Zustand store.

- [ ] **Step 1: Write the failing room-layout test**

Create `src/data/roomLayout.test.mjs` with assertions that the editable IDs are exactly `room-whiteboard`, `room-wall-frame-left`, `room-wall-frame-right`, and `room-photo-frame`; defaults match the currently rendered transforms; the exit X coordinate is less than `-3.05` and remains at or above the room minimum X `-3.4`; applying an override replaces position/turn and multiplies authored scale; and unmodified items retain their authored transform.

- [ ] **Step 2: Run the test and verify RED**

Run: `node --experimental-strip-types src/data/roomLayout.test.mjs`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `roomLayout.ts`.

- [ ] **Step 3: Implement the shared definitions**

Create typed authored items containing `id`, `label`, `position`, `rotationY`, and scalar `scale`. Set defaults from `RoomWorld`: whiteboard `[-2.72, 1.72, -2.34]`, left frame `[-0.95, 2.08, -2.38]`, right frame `[-0.08, 2.08, -2.38]`, and photo frame `[-0.45, 1.75, -2.38]`, all with turn `0` and scale `1`. Set the exit to `[-3.3, 0, 1.35]`. Implement immutable override resolution with finite positive scale validation delegated to the admin store later.

- [ ] **Step 4: Run the test and verify GREEN**

Run: `node --experimental-strip-types src/data/roomLayout.test.mjs`

Expected: PASS with exit code 0.

- [ ] **Step 5: Commit Task 1**

Run: `git add src/data/roomLayout.ts src/data/roomLayout.test.mjs && git commit -m "feat: define editable room layout"`

---

### Task 2: Persist Room Admin Overrides

**Files:**
- Modify: `src/store/adminLayoutStore.ts:1-250`
- Modify: `src/store/adminLayoutStore.test.mjs:1-70`

**Interfaces:**
- Consumes: `RoomEditableAssetId`, `ROOM_EDITABLE_ASSET_IDS`, and authored transforms from Task 1.
- Produces: `AdminLayoutAssetId = TownEditableAssetId | RoomEditableAssetId`, combined `ADMIN_LAYOUT_ASSET_IDS`, and `getAdminLayoutTransform` for either scene.

- [ ] **Step 1: Add failing persistence assertions**

Extend `adminLayoutStore.test.mjs` to assert all four room IDs are eligible, save a whiteboard transform with position `[-2.5, 1.9, -2.3]`, turn `0.1`, and size `1.2`, verify cloning/persistence, then reset only that override. Also assert an invalid zero-size room transform is rejected.

- [ ] **Step 2: Run the test and verify RED**

Run: `node --experimental-strip-types src/store/adminLayoutStore.test.mjs`

Expected: FAIL because room asset IDs are not accepted.

- [ ] **Step 3: Extend the store minimally**

Import the room IDs and definitions, combine town and room editable IDs, widen the asset union, retain `camp-nature-island` as the store's startup selection, and update `getAdminLayoutTransform` to search the correct authored collection. Keep storage key `pastel-plaza-admin-layout:v1`, password hashing, normalization, validation, cloning, and town override application unchanged.

- [ ] **Step 4: Run store tests and verify GREEN**

Run: `node --experimental-strip-types src/store/adminLayoutStore.test.mjs`

Expected: PASS with exit code 0.

- [ ] **Step 5: Commit Task 2**

Run: `git add src/store/adminLayoutStore.ts src/store/adminLayoutStore.test.mjs && git commit -m "feat: persist room admin transforms"`

---

### Task 3: Synchronize Room Rendering and Hotspots

**Files:**
- Modify: `src/components/scene/RoomWorld.tsx:1-114`
- Modify: `src/data/hotspots.ts:1-300`
- Modify: `src/data/hotspots.test.mjs`

**Interfaces:**
- Consumes: room authored definitions and admin overrides from Tasks 1-2.
- Produces: room meshes transformed from admin state and `getHotspotsForScene(scene, overrides)` that resolves room decoration/exit positions.

- [ ] **Step 1: Add failing synchronization assertions**

Extend `hotspots.test.mjs` with a whiteboard override at `[-2.45, 1.95, -2.28]`, turn `0.2`, size `1.25`; assert the resolved whiteboard hotspot X/Z matches the override, its marker height reflects the transformed Y plus its authored label offset, and its radius scales by `1.25`. Assert `room-exit.position` equals `roomExitPosition`.

- [ ] **Step 2: Run the test and verify RED**

Run: `node --experimental-strip-types src/data/hotspots.test.mjs`

Expected: FAIL because room overrides are ignored and the exit position is duplicated.

- [ ] **Step 3: Resolve room transforms in hotspots**

Widen the override parameter type to combined admin overrides. Map each decoration hotspot ID to the matching room asset ID, resolve X/Z, marker height, and radius from the transform, and source the exit position from `roomExitPosition`. Preserve all town hotspot behavior.

- [ ] **Step 4: Render resolved room transforms**

In `RoomWorld`, subscribe to admin overrides once, resolve each requested room item, and pass position, Y rotation, and uniform scale to each outer group. Replace hardcoded door coordinates with `roomExitPosition`. Keep frame contents and whiteboard drawing behavior unchanged.

- [ ] **Step 5: Run synchronization tests and verify GREEN**

Run: `node --experimental-strip-types src/data/hotspots.test.mjs && node --experimental-strip-types src/data/roomLayout.test.mjs`

Expected: both commands PASS.

- [ ] **Step 6: Commit Task 3**

Run: `git add src/components/scene/RoomWorld.tsx src/data/hotspots.ts src/data/hotspots.test.mjs && git commit -m "fix: synchronize room objects and hotspots"`

---

### Task 4: Scene-Aware Admin Panel

**Files:**
- Create: `src/components/ui/adminLayoutAssets.ts`
- Create: `src/components/ui/adminLayoutAssets.test.mjs`
- Modify: `src/components/ui/AdminLayoutPanel.tsx:1-210`
- Modify: `src/App.tsx:1-55`

**Interfaces:**
- Consumes: `activeScene`, town editable metadata, room editable metadata, and `getAdminLayoutTransform`.
- Produces: one Admin panel that lists only assets for the active scene and retains the existing five numeric controls.

- [ ] **Step 1: Add failing asset-list assertions**

Create `adminLayoutAssets.test.mjs`, import `getAdminAssetsForScene` from `adminLayoutAssets.ts`, and assert town results exclude room IDs while room results contain exactly the four requested IDs in whiteboard/left/right/photo order.

- [ ] **Step 2: Run the helper test and verify RED**

Run: `node --experimental-strip-types src/components/ui/adminLayoutAssets.test.mjs`

Expected: FAIL because `getAdminAssetsForScene` does not exist.

- [ ] **Step 3: Implement the asset helper and make the panel scene-aware**

Create/export `getAdminAssetsForScene(scene)` in `adminLayoutAssets.ts` using town and room metadata. Pass `activeScene` into `AdminLayoutPanel`, derive the picker and quick tabs from the helper, select the first valid asset when the scene changes, use `getAdminLayoutTransform` for defaults, title the editor `Town base editor` or `Room editor`, and keep X/Y/Z/Turn/Size/reset/password behavior unchanged. Render `<AdminLayoutPanel activeScene={activeScene} />` in both scenes from `App.tsx`.

- [ ] **Step 4: Run the helper test and build**

Run: `node --experimental-strip-types src/components/ui/adminLayoutAssets.test.mjs; if ($LASTEXITCODE -eq 0) { npm run build }`

Expected: test PASS; TypeScript and Vite build PASS with only the existing large-chunk warning if present.

- [ ] **Step 5: Commit Task 4**

Run: `git add src/components/ui/adminLayoutAssets.ts src/components/ui/adminLayoutAssets.test.mjs src/components/ui/AdminLayoutPanel.tsx src/App.tsx; git commit -m "feat: add room admin controls"`

---

### Task 5: Full Regression and Rendered QA

**Files:**
- No production files unless a failing check identifies a scoped defect.
- Store screenshots outside committed source.

**Interfaces:**
- Verifies the complete feature from UI input through store, rendering, hotspot proximity, and exit transition.

- [ ] **Step 1: Run all Node tests**

Run: `Get-ChildItem -Recurse -Filter *.test.mjs src | ForEach-Object { node --experimental-strip-types $_.FullName; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }`

Expected: every test exits 0.

- [ ] **Step 2: Run the production build**

Run: `npm run build`

Expected: PASS; no TypeScript errors.

- [ ] **Step 3: Start the exact local target**

Run: `npm run dev -- --port 5173`

Expected: Vite serves `http://127.0.0.1:5173`.

- [ ] **Step 4: Exercise the target flow with Playwright**

Browser plugin classification is absent in this session, so use the Playwright workflow. Verify: app identity and nonblank render; enter the room; open Admin and unlock/create password; select each of the four items; change Y and Size and observe the object move/resize; confirm its label remains aligned; reset it; walk to the shifted left door; press `E`; confirm the scene returns to town; inspect console warnings/errors; capture desktop evidence outside the repo.

- [ ] **Step 5: Final diff review**

Run: `git diff --check HEAD~4..HEAD` and `git status --short`.

Expected: no whitespace errors; only intentional user pre-existing changes remain unstaged.

- [ ] **Step 6: Commit any QA-only scoped corrections**

If QA required a correction, run its focused failing test first, apply the minimal fix, rerun all checks, then commit only those files with `git commit -m "fix: complete room layout QA"`. If no correction was needed, do not create an empty commit.
