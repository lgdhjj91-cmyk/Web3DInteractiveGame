# Shinchan final fixes — TDD and verification report

Date: 2026-07-12 (Asia/Kuala_Lumpur)

## Scope

- Restore an error boundary and fallback geometry around the inner animated Shinchan GLTF loader, reset by model URL.
- Dispatch Player animation state only on actual transitions, including scene-reset and blocked-input paths.
- Extract and test pure Shinchan animation playback configuration.
- Preserve the existing missing-action guard, model scale, forward rotation, movement/camera semantics, clip names, other characters, and attribution.

## RED evidence

Command:

```powershell
node --experimental-strip-types src/components/scene/models/shinchanAnimation.test.mjs
node --experimental-strip-types src/components/scene/models/shinchanRendererContracts.test.mjs
```

Observed exit code: `1`.

- `shinchanAnimation.test.mjs` failed with `ERR_MODULE_NOT_FOUND` for the deliberately not-yet-created `shinchanAnimation.ts` helper.
- `shinchanRendererContracts.test.mjs` failed with `AssertionError: Shinchan model load failures are caught by an error boundary`; the source did not contain `ModelErrorBoundary`.

These were the expected failures for the two missing renderer contracts before production changes.

## GREEN evidence

Focused new tests:

```powershell
node --experimental-strip-types src/components/scene/models/shinchanAnimation.test.mjs
node --experimental-strip-types src/components/scene/models/shinchanRendererContracts.test.mjs
```

Observed exit code: `0`.

Named regression set:

```powershell
node --experimental-strip-types src/components/scene/characterAnimation.test.mjs
node --experimental-strip-types src/components/scene/characterVisuals.test.mjs
node --experimental-strip-types src/components/scene/characterSelection.test.mjs
node --experimental-strip-types src/components/scene/playerMovement.test.mjs
node --experimental-strip-types src/components/scene/models/shinchanAnimation.test.mjs
node --experimental-strip-types src/components/scene/models/shinchanRendererContracts.test.mjs
```

Observed exit code: `0`.

## Final verification evidence

Full discovered Node assertion loop:

```powershell
$tests = Get-ChildItem -Path src -Recurse -Filter '*.test.mjs' | Sort-Object FullName
foreach ($test in $tests) {
  node --experimental-strip-types $test.FullName
  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
}
```

Observed: `Discovered 32 tests`, `PASS 32/32`, exit code `0`.

Production build:

```powershell
npm run build
```

Observed exit code: `0`; TypeScript build and Vite production build completed, with 636 modules transformed. Vite emitted the pre-existing advisory that the main minified chunk exceeds 500 kB (`1,304.18 kB`, gzip `361.01 kB`).

Diff validation:

```powershell
git diff --check
```

Observed exit code: `0`; only Git line-ending conversion warnings were printed.

## Implementation notes

- Exported and reused the existing generic `ModelErrorBoundary` from `LowPolyModel` instead of duplicating boundary behavior.
- `ShinchanModel` now owns the boundary; `LoadedShinchanModel` owns `useGLTF`, cloning, animations, and the existing safe missing-action lookup.
- Restored `ShinchanFallback` geometry and applied the existing Shinchan forward rotation and `SHINCHAN_MODEL_SCALE` wrapper.
- `getShinchanPlaybackConfig` specifies jump as `LoopOnce`, one repetition, clamped; idle/walk/run use `LoopRepeat`, infinite repetitions, unclamped.
- `lastAnimationStateRef` gates `setAnimationState`, and the same transition helper is used for movement, scene reset, and blocked input.

## Remaining concern

- The production bundle-size warning remains; it is unrelated to these fixes and was not changed.

## Final re-review: visible fallback scale

### RED

The renderer source contract was strengthened to inspect the bodies of `LoadedShinchanModel` and `ShinchanFallback` separately. It requires the loaded rig to retain `scale={SHINCHAN_MODEL_SCALE}` and rejects any `SHINCHAN_MODEL_SCALE` reference in the fallback body.

Command:

```powershell
node --experimental-strip-types src/components/scene/models/shinchanRendererContracts.test.mjs
```

Observed exit code: `1` with:

```text
AssertionError [ERR_ASSERTION]: fallback geometry remains visible at its authored unit scale
actual: function ShinchanFallback() { ... scale={SHINCHAN_MODEL_SCALE} ... }
expected: /SHINCHAN_MODEL_SCALE/
operator: doesNotMatch
```

This was the expected failure: unit-authored fallback primitives were being multiplied by the GLB rig scale `0.0016`.

### GREEN

The fallback wrapper's scale was removed while the identical loaded-rig wrapper retained `SHINCHAN_MODEL_SCALE`. The first production edit matched the wrong identical line; the strengthened test rejected it with `only the loaded rig uses the GLB authoring scale`. The function-scoped correction then passed.

Commands:

```powershell
node --experimental-strip-types src/components/scene/models/shinchanRendererContracts.test.mjs
node --experimental-strip-types src/components/scene/models/shinchanAnimation.test.mjs
node --experimental-strip-types src/components/scene/characterAnimation.test.mjs
node --experimental-strip-types src/components/scene/characterVisuals.test.mjs
node --experimental-strip-types src/components/scene/characterSelection.test.mjs
node --experimental-strip-types src/components/scene/playerMovement.test.mjs
```

Observed exit code: `0` with no assertion output.

### Final verification

Full discovered test loop:

```text
Discovered 32 tests
PASS 32/32
Exit code: 0
```

Production build:

```text
> tsc -b && vite build
✓ 636 modules transformed.
dist/assets/index-D_bnjcQo.js  1,304.17 kB │ gzip: 361.01 kB
✓ built in 1.96s
Exit code: 0
```

The existing Vite chunk-size advisory remains unrelated. Normal Shinchan rendering retains the exact `SHINCHAN_MODEL_SCALE` and forward rotation; animation lookup and playback behavior are unchanged. Fallback geometry now renders at its former authored unit size.
