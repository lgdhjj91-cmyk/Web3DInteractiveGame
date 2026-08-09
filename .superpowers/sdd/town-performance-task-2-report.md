# Town Performance Task 2 Report

## Status

DONE

Task 2 was implemented with a strict RED/GREEN cycle. The worktree was left uncommitted as required, and existing Task 1/user-owned changes were preserved.

## TDD Record

### RED

The required tests were created before any production edits:

- `src/components/scene/worldLabelVisibility.test.mjs`
- `src/game/worldPerformanceContracts.test.mjs`

Commands:

```text
node --experimental-strip-types src/components/scene/worldLabelVisibility.test.mjs
node --experimental-strip-types src/game/worldPerformanceContracts.test.mjs
```

Observed intended failures:

```text
Error [ERR_MODULE_NOT_FOUND]: Cannot find module
'.../src/components/scene/worldLabelVisibility.ts'

AssertionError [ERR_ASSERTION]:
/D:/Development/Web3DInteractiveGame/Web3DInteractiveGame/src/components/scene/DailyCoins.tsx
must not contain <pointLight

true !== false
```

The first test failed because the helper module did not yet exist. The contract test failed because the scoped coin light was still present. Both are the intended RED reasons.

### GREEN

After the minimal production implementation, both commands were rerun:

```text
node --experimental-strip-types src/components/scene/worldLabelVisibility.test.mjs
node --experimental-strip-types src/game/worldPerformanceContracts.test.mjs
```

Result: both exited `0` with no output.

## Implementation

- Added `shouldShowWorldLabel(distance, radius)` with finite-number validation, a nonnegative-radius guard, and inclusive `distance <= radius` behavior.
- Removed only the scoped point lights from daily coins, hidden stars, and `InteractiveObjectWrapper`.
- Preserved the daily coin model, ring, transparent sphere, collection radius, and collection timing.
- Preserved the hidden-star emissive model, ring, pickup radius, collection timing, sticker reward, and sound behavior.
- Hidden-star label proximity uses the existing runtime player-position distance and `shouldShowWorldLabel(distance, 4)`. A ref tracks the last near/far value so React state updates only on threshold crossings.
- Hotspot marker geometry and animation remain mounted; each `Html` label mounts only while that hotspot is near.
- Wandering-animal interaction/model behavior remains mounted; its `Html` button mounts only while near and outside build mode.
- Damped scale feedback and pointer-cursor behavior remain in `InteractiveObjectWrapper`.

## Files Changed

Created:

- `src/components/scene/worldLabelVisibility.ts`
- `src/components/scene/worldLabelVisibility.test.mjs`
- `src/game/worldPerformanceContracts.test.mjs`

Modified for Task 2:

- `src/components/scene/DailyCoins.tsx`
- `src/components/scene/HiddenStars.tsx`
- `src/components/scene/HotspotMarkers.tsx`
- `src/components/scene/PlazaWorld.tsx`
- `src/world/InteractiveObjectWrapper.tsx`

## Verification

All required verification was run fresh after implementation:

| Command | Result |
| --- | --- |
| `node --experimental-strip-types src/components/scene/worldLabelVisibility.test.mjs` | PASS, exit 0 |
| `node --experimental-strip-types src/game/worldPerformanceContracts.test.mjs` | PASS, exit 0 |
| `node --experimental-strip-types src/data/hiddenStars.test.mjs` | PASS, exit 0 |
| `node --experimental-strip-types src/ui/worldFeaturesUi.test.mjs` | PASS, exit 0 |
| `npx tsc -b --pretty false` | PASS, exit 0 |
| `rg -n "<pointLight" src/components/scene/DailyCoins.tsx src/components/scene/HiddenStars.tsx src/world/InteractiveObjectWrapper.tsx` | PASS: no matches; expected ripgrep exit 1 |
| `git diff --check --` scoped Task 2 production files | PASS, exit 0 |

Constraint audit:

- `src/components/GameCanvas.tsx` still contains `dpr={[1, 1.75]}`.
- `public/models/nature.glb` retained SHA-256 `DEB955EA7861B98E68BB6E871B3936D9A582749C77B67B98B4C1E9BB953C2A29`, matching the pre-edit hash.
- No application runtime dependency was added.
- No commit was created.

## Concerns

None. The repository remains intentionally dirty with pre-existing user-owned changes and the uncommitted Task 2 work.
