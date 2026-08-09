# Task 2: Shader-Stable Feedback and Nearby Labels

## Context

This is Task 2 of the approved town performance plan. Task 1 introduced `getRuntimePlayerPosition()` and integrated it into coins/stars. Preserve that work and all pre-existing user changes. Do not commit because several target files contain user-owned uncommitted changes.

## Global Constraints

- Keep `dpr={[1, 1.75]}` unchanged.
- Keep `public/models/nature.glb` byte-for-byte unchanged.
- Do not add an application runtime dependency.
- Preserve current movement, editor placement, collection, quest, scene-transition, and photo-frame behavior.
- Preserve all existing user changes in the dirty worktree.

## Files

- Create: `src/components/scene/worldLabelVisibility.ts`
- Create: `src/components/scene/worldLabelVisibility.test.mjs`
- Create: `src/game/worldPerformanceContracts.test.mjs`
- Modify: `src/components/scene/DailyCoins.tsx`
- Modify: `src/components/scene/HiddenStars.tsx`
- Modify: `src/components/scene/HotspotMarkers.tsx`
- Modify: `src/components/scene/PlazaWorld.tsx`
- Modify: `src/world/InteractiveObjectWrapper.tsx`

## Required TDD Cycle

1. Before production changes, create `worldLabelVisibility.test.mjs`:

```js
import assert from "node:assert/strict";
import { shouldShowWorldLabel } from "./worldLabelVisibility.ts";

assert.equal(shouldShowWorldLabel(3, 4), true);
assert.equal(shouldShowWorldLabel(4, 4), true);
assert.equal(shouldShowWorldLabel(4.01, 4), false);
assert.equal(shouldShowWorldLabel(Number.NaN, 4), false);
```

2. Create `worldPerformanceContracts.test.mjs` before removing lights. It must read `DailyCoins.tsx`, `HiddenStars.tsx`, and `InteractiveObjectWrapper.tsx`, then assert none contains `<pointLight`.
3. Run both tests. Record RED: helper module missing and/or light contract failing for the intended reason.
4. Implement and re-run both tests. Record GREEN.

## Required Implementation

- Implement `shouldShowWorldLabel(distance, radius)` using finite-number checks, a nonnegative radius, and `distance <= radius`.
- Remove `<pointLight>` from `DailyCoins`; keep the existing ring, transparent sphere, and coin model.
- Remove `<pointLight>` from `HiddenStars`; keep the existing emissive star model and ring.
- Remove the conditional `<pointLight>` from `InteractiveObjectWrapper`; keep damped scale feedback and pointer cursor behavior.
- In `HotspotMarkers`, mount `Html` only when that marker's `isNear` is true. Marker geometry and animation remain mounted.
- In `PlazaWorld.WanderingAnimal`, mount its `Html` button only when `isNear` is true and build mode is false.
- In each `HiddenStar`, determine label proximity from the existing runtime player-position distance. Use a ref plus state so `setState` runs only when the near/far boolean crosses the threshold. Use `shouldShowWorldLabel(distance, 4)` and render the `Star` `Html` only when near.
- Collection radius and collection timing remain unchanged.
- Do not remove unrelated static/scene lights.

## Verification

- `node --experimental-strip-types src/components/scene/worldLabelVisibility.test.mjs`
- `node --experimental-strip-types src/game/worldPerformanceContracts.test.mjs`
- `node --experimental-strip-types src/data/hiddenStars.test.mjs`
- `node --experimental-strip-types src/ui/worldFeaturesUi.test.mjs`
- `npx tsc -b --pretty false`
- `rg -n "<pointLight" src/components/scene/DailyCoins.tsx src/components/scene/HiddenStars.tsx src/world/InteractiveObjectWrapper.tsx` must have no matches.

## Report

Write the full report to `.superpowers/sdd/town-performance-task-2-report.md`, including RED/GREEN output, files changed, all verification commands/results, and concerns. Return only status, one-line test summary, and concerns.
