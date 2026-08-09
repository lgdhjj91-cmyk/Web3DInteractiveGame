# Task 1: Runtime Player Position and Spatial Caches

## Context

This is Task 1 of the approved town performance plan. The current worktree contains user-owned uncommitted changes. Preserve them and modify only the files listed here. Do not reformat adjacent code and do not commit because these target files already contain user changes that must not be swept into a task commit.

## Global Constraints

- Keep `dpr={[1, 1.75]}` unchanged.
- Keep `public/models/nature.glb` byte-for-byte unchanged.
- Do not add an application runtime dependency.
- Preserve current movement, editor placement, collection, quest, scene-transition, and photo-frame behavior.
- Preserve all existing user changes in the dirty worktree.

## Files

- Create: `src/game/runtimePlayerPosition.ts`
- Create: `src/game/runtimePlayerPosition.test.mjs`
- Modify: `src/components/scene/Player.tsx`
- Modify: `src/components/scene/DailyCoins.tsx`
- Modify: `src/components/scene/HiddenStars.tsx`
- Modify: `src/components/ui/AdminLayoutPanel.tsx`
- Modify: `src/editor/AssetLibrary.tsx`

## Required Interfaces

- `getRuntimePlayerPosition(): readonly [number, number, number]`
- `setRuntimePlayerPosition(x: number, y: number, z: number): void`

## Required TDD Cycle

1. Create `runtimePlayerPosition.test.mjs` first with this behavior:

```js
import assert from "node:assert/strict";
import { getRuntimePlayerPosition, setRuntimePlayerPosition } from "./runtimePlayerPosition.ts";

const reference = getRuntimePlayerPosition();
setRuntimePlayerPosition(2.5, 1.25, -4);
assert.strictEqual(getRuntimePlayerPosition(), reference);
assert.deepEqual([...getRuntimePlayerPosition()], [2.5, 1.25, -4]);
```

2. Run `node --experimental-strip-types src/game/runtimePlayerPosition.test.mjs` and record the expected failure caused by the missing module.
3. Implement the mutable snapshot using a single `Vec3` tuple initialized to `[0, 0, 3.6]`. Setters must mutate the tuple rather than replace it.
4. Run the same test and record the pass.

## Integration Requirements

- In `Player`, remove the `setPlayerPosition` selector and replace the per-frame Zustand call with `setRuntimePlayerPosition(group.position.x, group.position.y, group.position.z)`.
- Ensure the runtime snapshot is also correct immediately after a scene-spawn reset.
- In `DailyCoins` and `HiddenStars`, read `getRuntimePlayerPosition()` rather than `useGameStore.getState().playerPosition`.
- In `AdminLayoutPanel` and `AssetLibrary`, remove the `playerPosition` Zustand subscription. Read and copy the runtime snapshot only inside add/place click handlers.
- In `Player`, subscribe to `useAdminLayoutStore((state) => state.content.overrides)` and memoize resolved hotspots with dependencies `[activeScene, townOverrides]`.
- Memoize town visit areas with the same stable inputs. `recordLocationVisits` must receive the cached array rather than constructing it from overrides per frame.
- Preserve the existing `playerPosition` and `setPlayerPosition` fields in `gameStore` for compatibility; only remove the per-frame caller/subscribers covered above.

## Verification

- `node --experimental-strip-types src/game/runtimePlayerPosition.test.mjs`
- Relevant existing tests: `playerMovement.test.mjs`, `dailyCoins.test.mjs`, `hotspots.test.mjs`.
- `npx tsc -b --pretty false`
- `rg -n "setPlayerPosition\(" src/components/scene/Player.tsx` must have no match.

## Report

Write the full report to `.superpowers/sdd/town-performance-task-1-report.md`, including RED output, GREEN output, files changed, verification commands/results, and concerns. Return only `DONE`, a one-line test summary, and concerns.
