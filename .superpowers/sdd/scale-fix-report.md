# Shinchan Scale Fix — RED/GREEN Verification Report

Date: 2026-07-12 (Asia/Kuala_Lumpur)

## Scope

- Changed the expected and production Shinchan model scale from `0.0058` to `0.0016`.
- Did not change camera, movement, rotation, other characters, or animation behavior.
- Scale rationale: `0.0058 * (118 / 427) ≈ 0.00160`, targeting the midpoint of the measured Cubone/Cat footprint.

## RED

Updated `src/components/scene/characterSelection.test.mjs` first, then ran:

```text
node --experimental-strip-types src/components/scene/characterSelection.test.mjs
```

Result: expected failure, exit code 1.

```text
AssertionError [ERR_ASSERTION]: Shinchan uses the authored rig scale

0.0058 !== 0.0016
actual: 0.0058
expected: 0.0016
```

This proved the changed expectation detected the old production scale.

## GREEN

Changed only `SHINCHAN_MODEL_SCALE` in `src/components/scene/characterVisuals.ts` to `0.0016`, then reran:

```text
node --experimental-strip-types src/components/scene/characterSelection.test.mjs
```

Result: pass, exit code 0.

## Focused Verification

Commands:

```text
node --experimental-strip-types src/components/scene/characterSelection.test.mjs
node --experimental-strip-types src/components/scene/characterVisuals.test.mjs
```

Result: both pass, exit code 0.

Regression commands:

```text
node --experimental-strip-types src/components/scene/characterAnimation.test.mjs
node --experimental-strip-types src/components/scene/playerMovement.test.mjs
```

Result: both pass, exit code 0.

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

Result: pass, exit code 0. TypeScript project build and Vite production build completed; 635 modules transformed.

Vite emitted the pre-existing/non-blocking bundle-size warning that the main minified JavaScript chunk exceeds 500 kB (`1,302.85 kB`, gzip `360.79 kB`).

## Outcome

The test-first scale correction is implemented and all requested automated verification passed. Visual pixel height was not remeasured in this command-line verification; the numeric target follows the supplied rendered-QA ratio.
