# World Motion, Night Mode, and Daily Game Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add barn-centered animal roaming, six placeable animated assets, mill/water/cloud motion, persistent day modes with night lights, and a once-daily Tic-Tac-Toe coin challenge.

**Architecture:** Pure helpers own barn offsets, animation phases, environment palettes, bot decisions, and daily reward transitions. React Three Fiber components consume those helpers through refs and `useFrame`; Zustand persists only user choices and completed daily results, never per-frame animation state.

**Tech Stack:** React 19, TypeScript 5.8, Zustand 5, React Three Fiber 9, Three.js 0.179, Node assert tests, Vite 8

## Global Constraints

- No new runtime dependencies or physics engine.
- Preserve the approved authored layout and its 23 default build objects.
- New build assets support multiple instances and existing transform/duplicate/delete persistence.
- Lightbulb illumination is off in Day and on in Evening/Night.
- Tic-Tac-Toe consumes one attempt only on win/loss/draw and awards a win exactly once.

---

### Task 1: Barn-Centered Animals and Animation Helpers

**Files:** Modify `src/components/scene/animalWander.ts`, `src/components/scene/animalWander.test.mjs`, `src/components/scene/PlazaWorld.tsx`; create `src/components/scene/worldMotion.ts`, `src/components/scene/worldMotion.test.mjs`.

- [ ] Write failing tests for `getBarnAnimalHomes(barnPosition)`, bounded `loopedMotion`, and smoke phase values.
- [ ] Run both tests and confirm missing exports fail.
- [ ] Implement stable cow/sheep/pig/llama offsets around the barn, smaller radii, looped cloud motion, and smoke phase helpers; make `PlazaWorld` derive animal homes from resolved `camp-barn` and animate cloud refs.
- [ ] Run focused tests and `npm run build`; expect PASS.
- [ ] Commit with `git commit -m "feat: center animal and cloud motion"`.

### Task 2: Placeable Animated Assets and Rotating Mills

**Files:** Copy three GLBs to `public/models`; modify `src/data/assetRegistry.ts`, `src/data/assets.test.mjs`, `src/components/scene/models/WorldModels.tsx`, `src/world/SceneItem.tsx`; create `src/components/scene/models/AnimatedWorldAssets.tsx`.

- [ ] Add failing registry tests requiring `waterfall`, `pond`, `canal`, `animated-smoke`, `river-flow`, and `lightbulb` in `buildAssetIds` with valid definitions.
- [ ] Run registry tests and confirm missing IDs fail.
- [ ] Copy the three source GLBs, register six assets, and render custom Smoke/River/Lightbulb components plus animated mill blade/wheel assemblies; ensure SceneItem delegates custom animated assets without changing its transform wrapper.
- [ ] Run focused tests and build; expect PASS.
- [ ] Commit with `git commit -m "feat: add placeable animated world assets"`.

### Task 3: Persistent Day, Evening, and Night

**Files:** Create `src/store/environmentStore.ts`, `src/store/environmentStore.test.mjs`, `src/ui/EnvironmentModeControl.tsx`; modify `src/components/GameCanvas.tsx`, `src/App.tsx`, `src/styles.css`, and animated Lightbulb rendering.

- [ ] Write failing tests for Day fallback, storage normalization, palette selection, and bulb intensity `0/1/1` for Day/Evening/Night.
- [ ] Run the test and confirm missing module failure.
- [ ] Implement the versioned environment store and palette helpers, add the three-button HUD control, bind Canvas background/fog/lights, and gate bulb point lights by mode.
- [ ] Run focused tests and build; expect PASS.
- [ ] Commit with `git commit -m "feat: add evening and night modes"`.

### Task 4: Daily Tic-Tac-Toe Bot and Reward

**Files:** Modify `src/components/ui/ticTacToe.ts`, `src/components/ui/ticTacToe.test.mjs`, `src/components/ui/TicTacToeGame.tsx`; create `src/store/ticTacToeDailyStore.ts`, `src/store/ticTacToeDailyStore.test.mjs`; modify `src/game/questStore.ts` only to call its existing coin-credit action.

- [ ] Write failing tests for bot win/block/center/corner priority and daily terminal-state idempotency with a 2-coin win reward.
- [ ] Run tests and confirm missing exports/modules fail.
- [ ] Implement deterministic bot selection, daily date-keyed persistence, one terminal attempt per day, idempotent award, delayed bot UI move, locked completed board, and required result messages.
- [ ] Run focused tests and build; expect PASS.
- [ ] Commit with `git commit -m "feat: add daily tic tac toe reward"`.

### Task 5: Regression and Rendered QA

**Files:** No production files unless a focused regression test identifies a defect; screenshots and scripts remain outside the repository.

- [ ] Run all `*.test.mjs` files; expect zero failures.
- [ ] Run `npm run build`; expect no TypeScript errors.
- [ ] Use Playwright at `http://localhost:5173` to verify new assets appear and can be duplicated/transformed, environment modes visibly change, bulbs illuminate only outside Day, mills/cloud/smoke/water move across screenshots, animals stay near the barn, and Tic-Tac-Toe locks a completed date/rewards a forced win once.
- [ ] Run `git diff --check HEAD~5..HEAD` and review status so unrelated user changes remain untouched.
