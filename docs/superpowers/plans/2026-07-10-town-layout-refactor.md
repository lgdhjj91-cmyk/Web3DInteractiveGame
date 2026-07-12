# Town Layout Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Reorganize the existing 3D scene into a believable cute low-poly pastel town with clear zones, paths, landmarks, aligned hotspots, and a curated set of small town props.

**Architecture:** Static town placement moves into data files so the scene renders from a single layout source. Existing R3F model components stay responsible for loading/tinting models, while hotspots, quest visit areas, and player spawn read coordinates from layout data where practical.

**Tech Stack:** React 19, TypeScript, Vite, React Three Fiber, drei `useGLTF`, Three.js primitives, Zustand stores.

## Global Constraints

- Keep existing asset sizes mostly the same.
- Do not redesign the art style.
- Do not remove player movement, build mode, quests, hotspots, or modals.
- Do not randomly scatter objects.
- Use clear zones: `entrance`, `central_plaza`, `main_tent`, `market`, `nature_camp`, `village`, `gallery`.
- Curate only suitable small low-poly props from `D:\Development\3DModels`.
- Keep performance reasonable by mapping repeated layout data to components.

---

### Task 1: Layout And Registry Data

**Files:**
- Create: `src/data/assetRegistry.ts`
- Create: `src/data/townLayout.ts`
- Modify: `src/data/assets.ts`

**Interfaces:**
- Produces: `TownZone`, `TownLayoutItem`, `townLayoutItems`, `townHotspotPositions`, `townVisitAreas`, `townPlayerSpawn`, and `townAssetRegistry`.
- Consumes: `Vec3` from `src/types.ts`.

- [ ] **Step 1: Write layout consistency test**

Create `src/data/townLayout.test.mjs` that imports compiled-compatible modules through a simple duplicated coordinate check script or, if direct TS import is not available, run TypeScript build as the verification target.

- [ ] **Step 2: Add registry**

Add asset ids for existing landmarks and curated external props: bench, cart, fence, fence gate, curved fence, lantern, rock small, rock wide, hedge, road, road bend, floor stone.

- [ ] **Step 3: Add layout**

Create zone-based positions for entrance, plaza, tent, market, camp, village, gallery, paths, trees, grass, animals, and contact sign. Include comments explaining radial town logic and path branches.

- [ ] **Step 4: Keep build asset library working**

Re-export build-compatible `assets` and `assetsById` from `src/data/assets.ts`, sourcing definitions from the registry.

### Task 2: Render Static Town From Layout

**Files:**
- Modify: `src/components/scene/models/WorldModels.tsx`
- Modify: `src/components/scene/PlazaWorld.tsx`

**Interfaces:**
- Consumes: `townLayoutItems` and `townAssetRegistry`.
- Produces: rendered town objects with hotspot ids remaining aligned to layout data.

- [ ] **Step 1: Generalize model components**

Allow existing landmark components to accept `position`, `rotationY`, and `scale` props while preserving current fallbacks and model tinting.

- [ ] **Step 2: Add `TownAssetModel`**

Render by `assetId`, use GLB or FBX loader depending on the registry, and preserve custom fallback components for existing landmark assets.

- [ ] **Step 3: Replace scattered hard-coded placement**

Map layout data in `PlazaWorld.tsx` into landmark, prop, path, vegetation, and animal render groups. Leave ground, clouds, and water primitives as scene ambience.

### Task 3: Align Hotspots, Quests, And Spawn

**Files:**
- Modify: `src/data/hotspots.ts`
- Modify: `src/components/scene/Player.tsx`
- Modify: `src/store/gameStore.ts`

**Interfaces:**
- Consumes: `townHotspotPositions`, `townVisitAreas`, `townPlayerSpawn`.
- Produces: player starts at entrance, hotspot circles sit on moved objects, visit quests fire in new shop/camp zones.

- [ ] **Step 1: Update town hotspot coordinates**

Use layout data for circus/tent, fountain, shop, gallery, tic-tac-toe, sign, house, and animal hotspots.

- [ ] **Step 2: Update quest visit areas**

Move `printing_booth` to market and `camp` to nature/camp.

- [ ] **Step 3: Update spawn**

Set initial town spawn to the front entrance with no object overlap.

### Task 4: Curated External Assets

**Files:**
- Copy curated `.glb` files from `D:\Development\3DModels` to `public\models\town-props\`
- Modify: `ASSET_CREDITS.md`

**Interfaces:**
- Produces: local public model URLs used by `assetRegistry.ts`.

- [ ] **Step 1: Copy only curated props**

Copy small props: benches, cart, fences, lantern, rocks, hedge, road/path pieces, and floor stone.

- [ ] **Step 2: Credit source folder**

Add a short note that town props were curated from the local `D:\Development\3DModels` folder.

### Task 5: Verification

**Files:**
- Test via commands only.

- [ ] **Step 1: Run TypeScript/Vite build**

Run: `npm run build`

- [ ] **Step 2: Start local dev server**

Run: `npm run dev -- --port 5173`

- [ ] **Step 3: Inspect scene**

Use browser automation if available to confirm the canvas renders nonblank and the app has no console errors.
