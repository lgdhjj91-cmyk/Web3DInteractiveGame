# Task 3 Report

## Status

Implemented and committed Shinchan's skeleton-safe embedded GLB animation playback and cross-fades.

## Product files

- `src/components/scene/models/ShinchanModel.tsx`
  - Replaced `LowPolyModel` with `useGLTF`, `SkeletonUtils.clone` in `useMemo`, and `useAnimations` bound to the cloned scene.
  - Traverses the clone once to enable cast/receive shadows.
  - Cross-fades matching `idle`, `walk`, `run`, and `jump` actions over 0.2 seconds.
  - Configures jump as `LoopOnce` with clamping and other states as `LoopRepeat`.
- `src/components/scene/characterVisuals.ts`
  - Set Shinchan scale to `0.0058` and forward rotation to `Math.PI`.
- `src/components/scene/Player.tsx`
  - Removed the Shinchan-specific whole-model gait tilt and damps any prior tilt back to zero.
  - Retained the existing shared bob for every character.
- `public/models/shinchan.glb`
  - Already tracked and unchanged in this task, so it produced no staged diff.

## Verification

Commands run from the repository root:

```text
node --experimental-strip-types src/components/scene/characterAnimation.test.mjs
Exit code: 0

node --experimental-strip-types src/components/scene/playerMovement.test.mjs
Exit code: 0

npm run build
Exit code: 0
TypeScript completed; Vite transformed 635 modules and built successfully in 1.96s.
Known warning: generated JS chunk is larger than 500 kB after minification.

git diff --check
Exit code: 0 (line-ending conversion warnings only)
```

## Commit

- `6906e43 feat: animate Shinchan movement`

## Self-review

- Skeleton safety: each mounted Shinchan gets its own cloned hierarchy, and the animation mixer targets that clone.
- Cross-fade cleanup: the outgoing action fades out in the effect cleanup before the incoming action resets/fades in.
- Jump behavior: single playback and final-pose clamping match the brief; repeating clips explicitly use infinite repetition.
- Whole-model motion: the Shinchan-only lateral tilt was removed. Shared bob remains because it operates on the outer visual group while the authored clips operate on the rig; without interactive visual evidence, suppressing it would exceed the conditional instruction.
- Scope: no changes to the outer player scale, movement controller, follow camera, or attribution.

## Concerns

- Interactive browser inspection was intentionally not run per the brief. If the authored walk/run clips contain strong vertical root motion, Shinchan may visually double-bob; the shared bob can then be conditionally zeroed for Shinchan while retaining it for Cubone and Cat.
- The original delivery left two pre-Task-3 visual expectations unchanged; the review follow-up below resolves both and verifies the complete test set.

## Review follow-up: visual expectation tests

Resolved both Important review findings:

- `src/components/scene/characterSelection.test.mjs`: changed the expected Shinchan scale from `0.98` to `0.0058`; assertion now says `Shinchan uses the authored rig scale`.
- `src/components/scene/characterVisuals.test.mjs`: changed the expected Shinchan forward rotation from `-Math.PI / 2` to `Math.PI`; assertion now says `shinchan source faces -Z`.

Commands and results:

```text
node --experimental-strip-types src/components/scene/characterSelection.test.mjs
Exit code: 0

node --experimental-strip-types src/components/scene/characterVisuals.test.mjs
Exit code: 0

node --experimental-strip-types src/components/scene/characterAnimation.test.mjs
Exit code: 0

node --experimental-strip-types src/components/scene/playerMovement.test.mjs
Exit code: 0

$tests = rg --files src -g '*.test.mjs'; foreach ($test in $tests) { node --experimental-strip-types $test; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }
Exit code: 0; all 30 discovered test files passed.

npm run build
Exit code: 0; TypeScript and Vite completed, 635 modules transformed, built in 1.85s.
Known warning: generated JS chunk is larger than 500 kB after minification.

git diff --check
Exit code: 0 (line-ending conversion warnings only).
```

Follow-up commit:

- `47a1dff test: update Shinchan visual expectations`

Follow-up concerns: none beyond the existing non-blocking Vite chunk-size warning and the previously documented need for optional interactive double-bob inspection.
