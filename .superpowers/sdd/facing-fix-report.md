# Shinchan Facing Fix Verification Report

Date: 2026-07-12

## Scope

Correct Shinchan's model-specific forward-axis offset without changing movement math, camera behavior, animation behavior, model scale, or any other character.

## RED

Changed `src/components/scene/characterVisuals.test.mjs` first to expect `CHARACTER_VISUALS.shinchan.forwardRotationY` to equal `0`, with the assertion message `Shinchan's rig forward axis aligns with movement heading`.

Command:

```text
node --experimental-strip-types src/components/scene/characterVisuals.test.mjs
```

Result: expected failure, exit code 1. The assertion reported actual `3.141592653589793` (`Math.PI`) and expected `0`, proving the regression test detected the existing 180-degree offset.

## GREEN

Changed only `CHARACTER_VISUALS.shinchan.forwardRotationY` in `src/components/scene/characterVisuals.ts` from `Math.PI` to `0`.

Command:

```text
node --experimental-strip-types src/components/scene/characterVisuals.test.mjs
```

Result: pass, exit code 0.

## Focused Verification

Commands:

```text
node --experimental-strip-types src/components/scene/characterVisuals.test.mjs
node --experimental-strip-types src/components/scene/characterSelection.test.mjs
node --experimental-strip-types src/components/scene/characterAnimation.test.mjs
node --experimental-strip-types src/components/scene/playerMovement.test.mjs
```

Result: all four test files passed, exit code 0.

## Full Test Loop

Discovered every `*.test.mjs` file with `rg`, sorted the paths, and ran each with Node type stripping.

```text
Discovered 30 test files
Passed 30/30 test files
```

Result: exit code 0.

## Production Build

Command:

```text
npm run build
```

Result: pass, exit code 0. TypeScript and Vite completed; 635 modules transformed. Vite emitted the existing non-blocking warning that the 1,302.85 kB minified main JavaScript chunk exceeds 500 kB.

## Diff Audit

The source/test diff contains exactly two one-line behavioral expectation/value changes:

- Shinchan's test expectation and intent message.
- Shinchan's `forwardRotationY` value.

`SHINCHAN_MODEL_SCALE` remains `0.0016`. Cubone and Cat visual offsets are unchanged. No movement, camera, animation, model, or other character file was modified.
