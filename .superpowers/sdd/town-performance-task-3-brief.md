# Task 3: One-Shot Photo Rendering

## Context

This is Task 3 of the approved town performance plan. Disable permanent WebGL drawing-buffer preservation without breaking photo capture. Preserve Tasks 1-2 and all user-owned changes. Do not commit because target files already contain user-owned uncommitted changes.

## Global Constraints

- Keep `dpr={[1, 1.75]}` unchanged.
- Keep `public/models/nature.glb` byte-for-byte unchanged.
- Do not add an application runtime dependency.
- Preserve current movement, editor placement, collection, quest, scene-transition, and photo-frame behavior.
- Preserve all existing user changes in the dirty worktree.

## Files

- Create: `src/utils/gameFrameCapture.ts`
- Create: `src/utils/gameFrameCapture.test.mjs`
- Modify: `src/components/GameCanvas.tsx`
- Modify: `src/ui/PhotoModeOverlay.tsx`

## Required Interfaces

- `registerGameFrameRenderer(render: () => void): () => void`
- `renderGameFrameForCapture(): boolean`

## Required TDD Cycle

1. Create the test before production code:

```js
import assert from "node:assert/strict";
import { registerGameFrameRenderer, renderGameFrameForCapture } from "./gameFrameCapture.ts";

assert.equal(renderGameFrameForCapture(), false);
let renders = 0;
const unregister = registerGameFrameRenderer(() => { renders += 1; });
assert.equal(renderGameFrameForCapture(), true);
assert.equal(renders, 1);
unregister();
assert.equal(renderGameFrameForCapture(), false);
```

2. Run `node --experimental-strip-types src/utils/gameFrameCapture.test.mjs`; record RED for the missing module.
3. Implement minimal production code, then rerun and record GREEN.

## Required Implementation

- Store one module-level render callback.
- Registration replaces the current callback and returns cleanup that clears it only if it still owns the active registration.
- `renderGameFrameForCapture()` returns false when no callback exists; otherwise invokes it synchronously once and returns true.
- In `GameCanvas`, remove only `preserveDrawingBuffer: true`. Keep `antialias`, `powerPreference`, and `dpr={[1, 1.75]}` unchanged.
- Add a focused `CaptureFrameBridge` inside the Canvas. It uses `useThree()` and `useEffect()` to register `() => gl.render(scene, camera)` and unregister on cleanup.
- In `PhotoModeOverlay.takePhoto`, request `renderGameFrameForCapture()` immediately before calling `captureScreenshot(canvas, frame)`. If unavailable, use the existing failure status and do not attempt a blank capture.
- Do not recreate or key the Canvas when entering photo mode.

## Verification

- `node --experimental-strip-types src/utils/gameFrameCapture.test.mjs`
- `node --experimental-strip-types src/audio/photoUtilities.test.mjs`
- `npx tsc -b --pretty false`
- `rg -n "preserveDrawingBuffer" src/components/GameCanvas.tsx` must have no matches.
- `rg -n "dpr=\{\[1, 1\.75\]\}" src/components/GameCanvas.tsx` must match.

## Report

Write the full report to `.superpowers/sdd/town-performance-task-3-report.md`, including RED/GREEN evidence, all verification results, files changed, and concerns. Return only status, one-line tests, and concerns.
