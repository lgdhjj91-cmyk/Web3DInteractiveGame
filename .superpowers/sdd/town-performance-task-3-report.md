# Town Performance Task 3 Report

## Status

DONE

Task 3 was implemented with recorded RED/GREEN cycles. Permanent WebGL drawing-buffer preservation is disabled, while photo capture now requests one synchronous render immediately before copying the game canvas. The worktree remains uncommitted as required, and the existing Task 1-2 and user-owned changes were preserved.

## TDD Record

### Required RED

Created `src/utils/gameFrameCapture.test.mjs` before creating production code, using the required initial assertions.

Command:

```text
node --experimental-strip-types src/utils/gameFrameCapture.test.mjs
```

Observed intended failure, exit `1`:

```text
Error [ERR_MODULE_NOT_FOUND]: Cannot find module
'.../src/utils/gameFrameCapture.ts'
```

This was the intended RED because the required utility module did not yet exist.

### Required GREEN

Added the minimal module-level callback, registration, cleanup, and synchronous render interfaces, then reran:

```text
node --experimental-strip-types src/utils/gameFrameCapture.test.mjs
```

Result: exit `0` with no output.

### Ownership RED/GREEN

Added a focused regression assertion proving that cleanup from a stale registration must not clear a newer replacement registration. With unconditional cleanup, the test failed as intended, exit `1`:

```text
AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

false !== true
```

Added only the callback-identity guard to cleanup and reran the test. Result: exit `0` with no output.

### Reviewer Fix: Same-Callback Registration RED/GREEN

Review identified that callback identity does not uniquely identify a registration: registering the same function object twice allowed the first cleanup to clear the newer registration. Added a regression case that registers one shared renderer function twice, invokes the first cleanup, and requires the replacement to remain active.

Before the production fix, the focused test failed as intended, exit `1`:

```text
AssertionError [ERR_ASSERTION]: Expected values to be strictly equal:

false !== true

at src/utils/gameFrameCapture.test.mjs:28:8
```

Replaced callback-identity ownership with a unique `Symbol` token created for each registration. Cleanup now clears the callback only when its token still owns the active registration. The focused test then exited `0` with no output.

### Runtime-Discovered Canvas Selector RED/GREEN

The rendered Task 5 probe exposed a Task 3 integration bug: taking a photo produced `The world canvas is not ready yet.` and no download. R3F applies `className="game-canvas"` to its wrapper element, while `PhotoModeOverlay` queried `canvas.game-canvas`, incorrectly requiring the nested canvas itself to own that class.

Added source contract assertions to `src/ui/worldFeaturesUi.test.mjs` requiring `document.querySelector<HTMLCanvasElement>(".game-canvas canvas")` and rejecting the old `canvas.game-canvas` selector. Before the production edit, the focused test failed as intended, exit `1`:

```text
AssertionError [ERR_ASSERTION]: photo capture selects the canvas rendered inside the R3F wrapper

at src/ui/worldFeaturesUi.test.mjs:24:8
```

Changed only the selector in `PhotoModeOverlay` to `.game-canvas canvas`. The focused test then exited `0` with no output.

## Implementation

- Added `registerGameFrameRenderer(render: () => void): () => void` backed by one module-level callback.
- Registration replaces the current callback and records a unique registration token. Cleanup clears it only when its token still owns the active registration, including when consecutive registrations use the same callback function.
- Added `renderGameFrameForCapture(): boolean`; it returns `false` without a renderer, otherwise synchronously invokes the renderer exactly once and returns `true`.
- Removed only `preserveDrawingBuffer: true` from the `Canvas` WebGL options. `antialias`, `powerPreference`, and `dpr={[1, 1.75]}` remain unchanged.
- Added `CaptureFrameBridge` inside the existing `Canvas`. It obtains `gl`, `scene`, and `camera` through `useThree()`, registers `() => gl.render(scene, camera)` in `useEffect()`, and returns the registration cleanup.
- Updated `PhotoModeOverlay.takePhoto` to call `renderGameFrameForCapture()` immediately before `captureScreenshot(canvas, frame)`.
- `PhotoModeOverlay` selects the WebGL canvas nested inside R3F's `.game-canvas` wrapper, instead of expecting the wrapper class on the canvas element itself.
- If the renderer is unavailable, photo capture now reuses the existing `The photo could not be saved in this browser.` status and returns without attempting canvas capture.
- The existing Canvas is neither keyed nor recreated for photo mode.

## Files Changed

Created:

- `src/utils/gameFrameCapture.ts`
- `src/utils/gameFrameCapture.test.mjs`
- `.superpowers/sdd/town-performance-task-3-report.md`

Modified for Task 3:

- `src/components/GameCanvas.tsx`
- `src/ui/PhotoModeOverlay.tsx`
- `src/ui/worldFeaturesUi.test.mjs`

## Verification

All required verification was run fresh after implementation:

| Command | Result |
| --- | --- |
| `node --experimental-strip-types src/ui/worldFeaturesUi.test.mjs` | PASS, exit 0 |
| `node --experimental-strip-types src/utils/gameFrameCapture.test.mjs` | PASS, exit 0 |
| `node --experimental-strip-types src/audio/photoUtilities.test.mjs` | PASS, exit 0 |
| `npx tsc -b --pretty false` | PASS, exit 0 |
| `rg -n "preserveDrawingBuffer" src/components/GameCanvas.tsx` | PASS: no matches |
| `rg -n "dpr=\{\[1, 1\.75\]\}" src/components/GameCanvas.tsx` | PASS: match at line 59 |
| `git diff --check` | PASS, exit 0 |

Constraint audit:

- `public/models/nature.glb` retained SHA-256 `DEB955EA7861B98E68BB6E871B3936D9A582749C77B67B98B4C1E9BB953C2A29`, matching the pre-edit hash.
- No application runtime dependency was added; `package.json` and lockfiles were not changed for Task 3.
- Existing movement, editor placement, collection, quest, scene-transition, photo-frame, and Task 1-2 code paths were left intact.
- No Canvas key or photo-mode-driven recreation was introduced.
- No commit was created.

## Concerns

None. The repository remains intentionally dirty with pre-existing user-owned and Task 1-2 changes.
