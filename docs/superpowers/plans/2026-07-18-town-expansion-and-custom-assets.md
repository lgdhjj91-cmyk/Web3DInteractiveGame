# Town Expansion and Custom Assets Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add all supplied town-expansion assets, editable street and rail districts, moving animals and balloons, improved clouds, free floors/roads, and automatic custom GLB discovery.

**Architecture:** Extend the existing registry and authored layout for curated content, and add one generic `custom-model` asset whose per-object URL is stored in metadata. A Vite public-folder scanner produces the custom manifest consumed by both asset libraries.

**Tech Stack:** React 19, TypeScript 5.8, React Three Fiber, Drei, Three.js, Zustand, Vite 8, Node contract tests.

## Global Constraints

- Preserve existing local-storage data and stable landmark IDs.
- Add no new runtime dependency.
- All requested user floors and road pieces cost zero coins.
- Every curated static expansion item is editable through the Admin transform system.
- Custom GLB files live in `public/models/custom/` and default to free placement at scale `[1, 1, 1]`.

---

### Task 1: Expansion asset catalog

**Files:**
- Modify: `src/data/assetRegistry.ts`
- Modify: `src/data/assets.ts`
- Modify: `src/data/assets.test.mjs`
- Create: `public/models/town-expansion/*`

**Interfaces:**
- Produces: registered `TownAssetDefinition` values for every supplied model and buildable floor/path.

- [ ] Write assertions that each requested ID has the expected URL, scale, and zero build cost where applicable.
- [ ] Run `node --experimental-strip-types src/data/assets.test.mjs` and confirm the new IDs fail.
- [ ] Copy the supplied binaries and add minimal registry definitions.
- [ ] Re-run the contract test and confirm exit code 0.

### Task 2: Curated town districts and animals

**Files:**
- Modify: `src/data/townLayout.ts`
- Modify: `src/data/townLayout.test.mjs`
- Modify: `src/store/adminLayoutStore.ts`

**Interfaces:**
- Produces: `TownLayoutItem[]` containing Town Hall, gate, shopping street, rail station, balloons, chicken, and GLB pig placements.

- [ ] Add tests for all new zones, requested placement counts, eastern/northeastern bounds, storefront clearance, animal count, and admin editability.
- [ ] Run `node --experimental-strip-types src/data/townLayout.test.mjs` and confirm the missing district assertions fail.
- [ ] Add the curated layout using `item(...)`, expand movement bounds, and include chicken in roaming-actor filtering.
- [ ] Re-run the town and admin-store tests and confirm exit code 0.

### Task 3: Model rendering and motion

**Files:**
- Modify: `src/components/scene/models/WorldModels.tsx`
- Modify: `src/components/scene/PlazaWorld.tsx`
- Modify: `src/components/scene/worldMotion.ts`
- Modify: `src/components/scene/worldMotion.test.mjs`

**Interfaces:**
- Produces: `cloudDriftPosition(time, config)`, GLB chicken/pig rendering, textured sand, and floating balloon rendering.

- [ ] Add tests proving cloud positions are deterministic, staggered, continuous except for off-screen wrapping, and vertically bounded.
- [ ] Run `node --experimental-strip-types src/components/scene/worldMotion.test.mjs` and confirm the missing helper fails.
- [ ] Implement the motion helper and render new generic/custom assets through `LowPolyModel`.
- [ ] Extend animal type guards, labels, speeds, homes, and wander rendering for chicken.
- [ ] Re-run motion, model contract, and animal tests and confirm exit code 0.

### Task 4: Automatic custom GLB discovery

**Files:**
- Create: `scripts/customModelManifest.mjs`
- Modify: `vite.config.ts`
- Create: `public/models/custom/README.md`
- Create: `public/models/custom/manifest.json`
- Create: `src/data/customModelAssets.ts`
- Create: `src/data/customModelAssets.test.mjs`
- Modify: `src/editor/editorStore.ts`
- Modify: `src/world/SceneItem.tsx`

**Interfaces:**
- Produces: `normalizeCustomModelManifest(value)`, `loadCustomModelManifest()`, and `addCustomObject(asset, nearPosition)`.

- [ ] Add tests for safe manifest normalization, human names, URL preservation, invalid-entry rejection, and custom object metadata.
- [ ] Run the new tests and confirm they fail because the module/API does not exist.
- [ ] Implement the scanner, Vite watcher, loader, generic custom object ID, and metadata-backed renderer.
- [ ] Re-run custom asset and editor tests and confirm exit code 0.

### Task 5: User and Admin asset libraries

**Files:**
- Modify: `src/editor/AssetLibrary.tsx`
- Modify: `src/components/ui/AdminLayoutPanel.tsx`
- Modify: `src/styles.css`
- Modify: `src/components/ui/adminLayoutAssets.test.mjs`

**Interfaces:**
- Consumes: registered free assets, `loadCustomModelManifest()`, `addCustomObject(...)`, and `addAdminCustomObject(...)`.
- Produces: searchable grouped Build library and Admin custom-model picker with non-blocking manifest status.

- [ ] Add UI contract assertions for free floors/roads and custom-model controls.
- [ ] Run the UI contracts and confirm the new labels/API fail.
- [ ] Implement grouped expansion/custom sections using the existing visual language and placement feedback.
- [ ] Re-run UI contracts and confirm exit code 0.

### Task 6: Full verification

**Files:**
- Verify all modified source, public assets, and documentation.

**Interfaces:**
- Consumes: all prior deliverables.
- Produces: reproducible evidence for the nine requested enhancements.

- [ ] Run every `*.test.mjs` contract with Node type stripping and require zero failures.
- [ ] Run `npm run build` and require TypeScript plus Vite exit code 0.
- [ ] Start the local app and inspect the town and Admin/Build workflows in a browser at desktop and narrow viewport sizes.
- [ ] Add a temporary GLB to `public/models/custom/`, verify the manifest/library refresh, then remove only that verified temporary copy.
- [ ] Compare the final diff and a requirement checklist to all nine user items before reporting completion.

