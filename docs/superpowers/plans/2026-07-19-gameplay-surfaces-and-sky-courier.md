# Gameplay Surfaces and Sky Courier Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add lightweight admin-authored collision/standable surfaces and a playable hot-air-balloon coin game.

**Architecture:** Pure geometry helpers resolve attached rotated box/ramp volumes and feed the existing movement loop. The existing editor metadata persists volume settings. A pure deterministic flight simulation powers a React modal using generated WebP sprites and the existing quest coin store.

**Tech Stack:** React 19, TypeScript, Three.js/R3F, Zustand, CSS, Node test runner.

## Global Constraints

- Add no physics or UI dependency.
- Preserve the existing scene-object persistence and export format.
- Keep collision cost proportional only to objects that own gameplay volumes.
- Support keyboard, pointer, and touch input.

---

### Task 1: Gameplay volume geometry

**Files:**
- Create: `src/game/gameplaySurfaces.ts`
- Test: `src/game/gameplaySurfaces.test.mjs`

**Interfaces:**
- Produces `resolveGameplaySurfaces(objects)`, `resolveHorizontalMovement(...)`, and `getSupportHeight(...)` for the movement loop and preview UI.

- [ ] Write tests for block rejection/sliding, rotated boxes, platform support, ramp interpolation, explicit disable, and suggested asset presets.
- [ ] Run `node --test src/game/gameplaySurfaces.test.mjs` and confirm the missing-module failure.
- [ ] Implement the typed volume schema and pure geometry helpers.
- [ ] Re-run the test and confirm all cases pass.

### Task 2: Movement and editor integration

**Files:**
- Modify: `src/components/scene/playerMovement.ts`
- Modify: `src/components/scene/Player.tsx`
- Modify: `src/components/ui/AdminLayoutPanel.tsx`
- Modify: `src/world/SceneItem.tsx`
- Modify: `src/styles.css`
- Test: `src/components/scene/playerMovement.test.mjs`
- Test: `src/game/gameplaySurfaceContracts.test.mjs`

**Interfaces:**
- Consumes the Task 1 resolved surfaces.
- Produces persisted admin controls and a selected-volume 3D preview.

- [ ] Add failing movement tests for walking up a ramp, jumping onto a platform, falling from a platform, and blocking a wall.
- [ ] Add failing contract tests for admin labels and preview wiring.
- [ ] Run both tests and confirm the expected failures.
- [ ] Pass scene-object surfaces to movement, render preview geometry, and add admin mode/dimension controls.
- [ ] Re-run the focused tests and the editor-store tests.

### Task 3: Balloon simulation and daily reward

**Files:**
- Create: `src/game/skyCourierGame.ts`
- Create: `src/store/skyCourierStore.ts`
- Test: `src/game/skyCourierGame.test.mjs`
- Test: `src/store/skyCourierStore.test.mjs`

**Interfaces:**
- Produces `createSkyCourierState`, `stepSkyCourier`, `setSkyCourierHeating`, and `claimSkyCourierDailyReward`.

- [ ] Write failing tests for heating/gravity, coin collection, gate collision, finish, and once-daily reward claims.
- [ ] Run the focused tests and confirm missing-module failures.
- [ ] Implement deterministic fixed-step physics and persisted reward state.
- [ ] Re-run the focused tests and confirm they pass.

### Task 4: Balloon world entry and modal UI

**Files:**
- Create: `src/components/ui/SkyCourierGame.tsx`
- Modify: `src/data/hotspots.ts`
- Modify: `src/types.ts`
- Modify: `src/components/scene/Player.tsx`
- Modify: `src/components/scene/HotspotMarkers.tsx`
- Modify: `src/components/ui/ModalOverlay.tsx`
- Modify: `src/styles.css`
- Add: `public/game/sky-courier/balloon.webp`
- Add: `public/game/sky-courier/cloud-gate.webp`
- Add: `public/game/sky-courier/coin.webp`
- Add: `public/game/sky-courier/finish.webp`
- Test: `src/game/skyCourierContracts.test.mjs`

**Interfaces:**
- Consumes the Task 3 simulation and quest store `awardCoins` action.
- Produces a vertically gated `balloon-flight` hotspot and responsive playable modal.

- [ ] Add failing contract tests for the modal variant, generated assets, vertical gating, and control copy.
- [ ] Run the test and confirm the expected failures.
- [ ] Resolve the balloon hotspot from scene objects, enforce vertical proximity, and render the RAF-driven game.
- [ ] Add responsive styling based on the accepted generated concept.
- [ ] Re-run the focused contract and hotspot tests.

### Task 5: Full verification

**Files:**
- Verify all changed source and generated assets.

- [ ] Run `node --test` and confirm zero failures.
- [ ] Run `npm run build` and confirm exit code 0.
- [ ] Use the in-app browser to verify page identity, no overlay, console health, admin collider configuration, raised-platform balloon entry, game input, restart, and responsive layout.
- [ ] Compare the final browser screenshot with `tmp/imagegen/sky-courier/concept.png` using image inspection and fix material visual drift.
