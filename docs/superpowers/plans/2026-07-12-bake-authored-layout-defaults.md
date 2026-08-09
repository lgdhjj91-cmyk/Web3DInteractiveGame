# Bake Authored Layout Defaults Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the attached 49 admin transforms and 23 user-built objects the authored startup/reset layout.

**Architecture:** Two focused data modules will hold the exact exported records: one for admin transforms and one for user-built objects. Town and room layout constructors consume the authored admin transform map, while the editor store clones the authored build objects for fresh state and Reset Layout without overwriting persisted browser layouts during hydration.

**Tech Stack:** TypeScript 5.8, React 19, Zustand 5 persistence, React Three Fiber 9, Node assert tests, Vite 8

## Global Constraints

- Match admin objects by stable admin ID and build objects by unique object ID.
- Preserve all 23 build records exactly, including duplicate display labels and every `Copy` object.
- Preserve existing browser layouts until the user presses Reset Layout.
- Reset Layout restores 23 authored objects and never produces an empty layout.
- Do not add a runtime JSON importer, new dependency, or unrelated refactor.

---

### Task 1: Capture the Attached Exports as Typed Authored Data

**Files:**
- Create: `src/data/authoredAdminTransforms.ts`
- Create: `src/data/authoredAdminTransforms.test.mjs`
- Create: `src/data/defaultBuildLayout.ts`
- Create: `src/data/defaultBuildLayout.test.mjs`

**Interfaces:**
- Produces: `AUTHORED_ADMIN_TRANSFORMS: Readonly<Record<string, { position: Vec3; rotationY: number; scaleMultiplier: number }>>`.
- Produces: `DEFAULT_BUILD_OBJECTS: readonly AuthoredBuildObject[]` and `cloneDefaultBuildObjects(): SceneObject[]`.
- Consumes: the first and second JSON values in `C:/Users/hjj/.codex/attachments/be1d69d5-6176-4683-b942-61328ebe8065/pasted-text.txt` exactly once during implementation.

- [ ] **Step 1: Write failing export-integrity tests**

Create tests that import the missing modules and assert:

```js
assert.equal(Object.keys(AUTHORED_ADMIN_TRANSFORMS).length, 49);
assert.equal(Object.keys(AUTHORED_ADMIN_TRANSFORMS).filter((id) => id.startsWith("room-")).length, 4);
assert.equal(DEFAULT_BUILD_OBJECTS.length, 23);
assert.equal(new Set(DEFAULT_BUILD_OBJECTS.map((object) => object.id)).size, 23);
assert.deepEqual(
  Object.fromEntries(["wooden-deer", "road", "path-stone", "floor-stone"].map((assetId) => [assetId, DEFAULT_BUILD_OBJECTS.filter((object) => object.assetId === assetId).length])),
  { "wooden-deer": 1, road: 7, "path-stone": 9, "floor-stone": 6 }
);
assert.equal(DEFAULT_BUILD_OBJECTS.filter((object) => object.label === "Cream Path Tile Copy").length, 2);
assert.deepEqual(DEFAULT_BUILD_OBJECTS.find((object) => object.id === "14bad554-8765-449c-9d63-e748941b0040")?.position, [-1.549, 0, 6.51]);
assert.deepEqual(AUTHORED_ADMIN_TRANSFORMS["room-whiteboard"]?.position, [-3.42, 2.72, -0.14]);
assert.deepEqual(AUTHORED_ADMIN_TRANSFORMS["entrance-arch-left"]?.position, [-5.533, 0, 4.682]);
```

- [ ] **Step 2: Run tests and verify RED**

Run: `node --experimental-strip-types src/data/authoredAdminTransforms.test.mjs; node --experimental-strip-types src/data/defaultBuildLayout.test.mjs`

Expected: both fail with `ERR_MODULE_NOT_FOUND`.

- [ ] **Step 3: Create the authored admin transform module**

Copy the attachment's complete second JSON value into `AUTHORED_ADMIN_TRANSFORMS`, preserving all 49 keys and numeric values. Type the map with `Vec3`, `rotationY`, and positive `scaleMultiplier`; do not normalize angles or round numbers.

- [ ] **Step 4: Create the default build-layout module**

Copy all 23 records from the attachment's first JSON value into `DEFAULT_BUILD_OBJECTS`, preserving IDs, asset IDs, positions, rotations, scales, labels, and metadata. Export `cloneDefaultBuildObjects()` that returns new objects, vector arrays, and metadata objects so store mutations cannot alter the authored constants.

- [ ] **Step 5: Run tests and verify GREEN**

Run: `node --experimental-strip-types src/data/authoredAdminTransforms.test.mjs; if ($LASTEXITCODE -eq 0) { node --experimental-strip-types src/data/defaultBuildLayout.test.mjs }`

Expected: both pass with exit code 0.

- [ ] **Step 6: Commit Task 1**

Run: `git add src/data/authoredAdminTransforms.ts src/data/authoredAdminTransforms.test.mjs src/data/defaultBuildLayout.ts src/data/defaultBuildLayout.test.mjs; git commit -m "feat: capture authored layout exports"`

---

### Task 2: Bake Admin Transforms into Town and Room Defaults

**Files:**
- Modify: `src/data/townLayout.ts`
- Modify: `src/data/townLayout.test.mjs`
- Modify: `src/data/roomLayout.ts`
- Modify: `src/data/roomLayout.test.mjs`
- Modify: `src/store/adminLayoutStore.test.mjs`

**Interfaces:**
- Consumes: `AUTHORED_ADMIN_TRANSFORMS` from Task 1.
- Produces: town and room authored items whose resolved defaults equal the attachment after position, rotation, and scale multiplier application.

- [ ] **Step 1: Add failing representative and coverage assertions**

Assert every authored transform ID resolves through `getAdminLayoutTransform(id, {})` to the exported position/rotation and `scaleMultiplier: 1`. For town items, assert rendered scale equals the pre-bake scale multiplied by the export multiplier for representative multipliers `1`, `1.3`, `1.5`, `2`, and `3`. Replace the old room position expectations with the four exported positions and assert room rotation/scale values, including whiteboard turn `7.853981633974483` and size `1.2`.

- [ ] **Step 2: Run focused tests and verify RED**

Run: `node --experimental-strip-types src/data/townLayout.test.mjs; node --experimental-strip-types src/data/roomLayout.test.mjs; node --experimental-strip-types src/store/adminLayoutStore.test.mjs`

Expected: failures show current authored positions differ from the export.

- [ ] **Step 3: Apply authored transforms in the town item constructor**

In `item(...)`, look up `AUTHORED_ADMIN_TRANSFORMS[id]`. When present, return its cloned position, `[0, rotationY, 0]`, and `scale.map(value => value * scaleMultiplier)`; otherwise retain the supplied authored values. Keep hotspot IDs, locking, zones, and wander radii unchanged.

- [ ] **Step 4: Apply authored transforms to room items**

Construct each of the four `roomLayoutItems` from its base record plus the matching authored transform. Use the exported position and rotation directly and multiply base scalar scale by the exported multiplier.

- [ ] **Step 5: Run focused tests and verify GREEN**

Run: `node --experimental-strip-types src/data/townLayout.test.mjs; if ($LASTEXITCODE -eq 0) { node --experimental-strip-types src/data/roomLayout.test.mjs }; if ($LASTEXITCODE -eq 0) { node --experimental-strip-types src/store/adminLayoutStore.test.mjs }`

Expected: all three pass.

- [ ] **Step 6: Commit Task 2**

Run: `git add src/data/townLayout.ts src/data/townLayout.test.mjs src/data/roomLayout.ts src/data/roomLayout.test.mjs src/store/adminLayoutStore.test.mjs; git commit -m "feat: bake admin transforms into defaults"`

---

### Task 3: Make Build Layout Startup and Reset Use Authored Defaults

**Files:**
- Modify: `src/editor/editorStore.ts`
- Create: `src/editor/editorStore.test.mjs`

**Interfaces:**
- Consumes: `cloneDefaultBuildObjects()` from Task 1.
- Produces: `resetLayout(): void` in place of `clearLayout()` and a testable `createDefaultEditorObjects()` clone helper.

- [ ] **Step 1: Write failing editor-default tests**

Assert `createDefaultEditorObjects()` returns 23 objects, returns fresh nested arrays/metadata on repeated calls, and contains all exported IDs. Mutate/delete/add records in a working array, invoke the pure `resetEditorObjects()` helper, and assert it returns the exact 23 authored defaults with no selection.

- [ ] **Step 2: Run the test and verify RED**

Run: `node --experimental-strip-types src/editor/editorStore.test.mjs`

Expected: FAIL because the default/reset helpers do not exist.

- [ ] **Step 3: Implement startup and reset semantics**

Export `createDefaultEditorObjects()` as a wrapper around `cloneDefaultBuildObjects()`. Initialize Zustand `objects` with this helper. Replace `clearLayout` in `EditorState` and the store implementation with `resetLayout`, setting `objects: createDefaultEditorObjects()` and `selectedObjectId: null`. Keep the persist key and `partialize` unchanged so existing saved arrays—including an intentionally saved empty legacy array—hydrate over the new initial state.

- [ ] **Step 4: Run the editor test and verify GREEN**

Run: `node --experimental-strip-types src/editor/editorStore.test.mjs`

Expected: PASS with exit code 0.

- [ ] **Step 5: Commit Task 3**

Run: `git add src/editor/editorStore.ts src/editor/editorStore.test.mjs; git commit -m "feat: reset build layout to authored defaults"`

---

### Task 4: Add the Reset Layout Control

**Files:**
- Modify: `src/editor/BuildModeToolbar.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: `useEditorStore(state => state.resetLayout)`.
- Produces: a visible `Reset Layout` button in Build mode.

- [ ] **Step 1: Add a failing source-level UI assertion**

Extend `src/editor/editorStore.test.mjs` to read `BuildModeToolbar.tsx` and assert it contains `Reset Layout` and `resetLayout`, and does not contain `Clear Layout` or `clearLayout`.

- [ ] **Step 2: Run the test and verify RED**

Run: `node --experimental-strip-types src/editor/editorStore.test.mjs`

Expected: FAIL because the toolbar has no reset control.

- [ ] **Step 3: Add the reset button**

Subscribe to `resetLayout` in `BuildModeToolbar`. Inside `.build-toolbar`, add `<button type="button" className="build-toolbar__reset" onClick={resetLayout}>Reset Layout</button>`. Add only the focused styles needed to match existing cream controls and keep the button usable at desktop and mobile widths.

- [ ] **Step 4: Run test and build**

Run: `node --experimental-strip-types src/editor/editorStore.test.mjs; if ($LASTEXITCODE -eq 0) { npm run build }`

Expected: test and build pass with only the existing bundle-size warning.

- [ ] **Step 5: Commit Task 4**

Run: `git add src/editor/BuildModeToolbar.tsx src/editor/editorStore.test.mjs src/styles.css; git commit -m "feat: add reset layout control"`

---

### Task 5: Full Regression and Rendered QA

**Files:**
- No production changes unless a focused failing test identifies a defect.
- Save temporary Playwright scripts and screenshots outside the repository.

**Interfaces:**
- Verifies authored data, persistence-safe startup, reset behavior, and representative town/room rendering.

- [ ] **Step 1: Run every Node test**

Run: `Get-ChildItem -Recurse -Filter *.test.mjs src | ForEach-Object { node --experimental-strip-types $_.FullName; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }`

Expected: every test exits 0.

- [ ] **Step 2: Run the production build**

Run: `npm run build`

Expected: PASS with no TypeScript errors.

- [ ] **Step 3: Exercise fresh and persisted browser states**

Using regular Playwright because the Browser plugin is unavailable, create a fresh context at `http://localhost:5173`, verify diagnostics report 23 build objects, enter Build mode, modify or delete an object, click Reset Layout, and verify diagnostics returns to 23 with the attached IDs/transforms. In a second context pre-seeded with a distinct persisted object array, reload and verify hydration preserves that saved array until Reset Layout is clicked.

- [ ] **Step 4: Verify representative admin resets**

Open Admin in town and room, adjust then reset `entrance-arch-left` and `room-whiteboard`, and confirm the controls return to `[-5.533, 0, 4.682]` and `[-3.42, 2.72, -0.14]` respectively. Capture desktop screenshot evidence outside the repository and inspect console errors.

- [ ] **Step 5: Review final diff**

Run: `git diff --check HEAD~4..HEAD; git status --short`

Expected: no whitespace errors; unrelated pre-existing user changes remain untouched.
