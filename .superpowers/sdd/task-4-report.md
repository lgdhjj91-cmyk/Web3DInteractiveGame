# Task 4 Report: Attribution and Full Regression Verification

## Status

Completed on 2026-07-12 (Asia/Kuala_Lumpur). Only `ASSET_CREDITS.md` was committed. QA scripts and screenshots were written under the Windows temporary directory, outside the repository.

## Attribution change

Updated the existing `public/models/shinchan.glb` row to retain its local source (`D:\Coding\LowPolyModels\MainCharacter\shinchan.glb`) and existing “User-provided local model” wording, identify it as the animated model used by the controller example, and link the original model page: https://sketchfab.com/3d-models/shinchan-104d8e53f1034201bac4a8f0aa999ab8. No license was inferred or added.

Committed as `b72bfc1` (`docs: credit animated Shinchan model`). The commit contains one file and one changed row only.

## Repository assertion tests

Exact command:

```powershell
$tests = rg --files src -g '*.test.mjs'
foreach ($test in $tests) { node --experimental-strip-types $test; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }
```

Result: exit code 0. All 30 discovered tests completed with no assertion failures:

```text
src\world\sceneItemPosition.test.mjs
src\store\ticTacToeDailyStore.test.mjs
src\store\roomContentStore.test.mjs
src\store\galleryContentStore.test.mjs
src\store\environmentStore.test.mjs
src\store\adminLayoutStore.test.mjs
src\game\questStore.test.mjs
src\editor\editorStore.test.mjs
src\editor\editorOperations.test.mjs
src\data\townLayout.test.mjs
src\data\roomLayout.test.mjs
src\data\hotspots.test.mjs
src\data\hiddenStars.test.mjs
src\data\defaultBuildLayout.test.mjs
src\data\dailyCoins.test.mjs
src\data\authoredAdminTransforms.test.mjs
src\data\assets.test.mjs
src\components\ui\ticTacToe.test.mjs
src\components\ui\layoutExport.test.mjs
src\components\ui\adminLayoutAssets.test.mjs
src\components\scene\characterSelection.test.mjs
src\components\scene\characterAnimation.test.mjs
src\components\scene\cameraControls.test.mjs
src\components\scene\animalWander.test.mjs
src\components\scene\characterVisuals.test.mjs
src\components\scene\hotspotMarkerVisuals.test.mjs
src\components\scene\playerMovement.test.mjs
src\components\scene\worldMotion.test.mjs
src\components\scene\models\modelGrounding.test.mjs
src\components\scene\models\animatedAssetModels.test.mjs
ALL_ASSERTION_TESTS_PASSED
```

## Production build

Command: `npm run build`

Result: exit code 0. TypeScript build and Vite production build succeeded; 635 modules transformed and `dist` generated.

```text
dist/index.html                     0.47 kB | gzip:   0.30 kB
dist/assets/index-M8t1w0bA.css     23.38 kB | gzip:   5.08 kB
dist/assets/index-yRkjLQBU.js   1,302.85 kB | gzip: 360.79 kB
✓ built in 1.75s
```

Vite emitted its existing advisory that a minified chunk exceeds 500 kB; this is a warning, not a build failure.

## Rendered browser QA

The Browser plugin was absent, so the required fallback was regular Playwright via `C:\Users\hjj\.codex\skills\playwright-skill`. The skill’s `detectDevServers` helper was run first and found `http://localhost:5173`; therefore no second Vite process was started. Automation used visible Chromium (`headless: false`), a parameterized `TARGET_URL`, and the temporary script `C:\Users\hjj\AppData\Local\Temp\playwright-test-shinchan-task4.js`.

Tested URL: `http://localhost:5173`

Viewports:

- Desktop: 1440 × 900
- Mobile/touch: 390 × 844

Both runs returned HTTP 200, page title and visible identity “Pastel Plaza”, a full-viewport nonblank canvas, a visible character switcher/overlay, and zero captured console errors or uncaught page errors. Desktop exercised the UI character switcher; mobile used keyboard character cycling after confirming the control was visible because synthetic touch-click switching did not update diagnostics reliably under Playwright mobile emulation.

`window.__THREE_GAME_DIAGNOSTICS__` evidence on both viewports:

- Cubone: selected, grounded, stationary, and visibly rendered.
- Cat: selected, grounded, stationary, and visibly rendered.
- Shinchan idle: selected, grounded, `isMoving: false`.
- Shinchan walk: position changed while grounded and `isMoving: true` with W held.
- Shinchan run: position advanced faster while grounded and `isMoving: true` with W + Shift held.
- Shinchan jump: Y reached 0.32, `isGrounded: false`, after Space.

Screenshots visually show Shinchan rendering in each state, Cubone and cat still rendering after selection, and the camera continuing to follow/frame the player as movement changes the world position. Diagnostics do not expose the active animation clip name or camera transform, so exact clip playback and numerical camera invariance could not be directly introspected; state/input transitions plus state-specific screenshots are the recorded evidence. No model-load or animation errors appeared in the captured console.

Screenshot directory: `C:\Users\hjj\AppData\Local\Temp\shinchan-task4-qa`

Files (each exists for both `desktop` and `mobile`):

```text
{viewport}-cubone.png
{viewport}-cat.png
{viewport}-shinchan-idle.png
{viewport}-shinchan-walk.png
{viewport}-shinchan-run.png
{viewport}-shinchan-jump.png
```

## Self-review and risks

- Attribution wording preserves the prior local-file statement and does not conflate the controller repository’s MIT license with the model license.
- `git show --stat` scope is one committed file; unrelated untracked `.superpowers/` content was not staged.
- Desktop screenshots clearly show the follow framing. On the narrow mobile viewport, the existing Daily Quests/HUD overlay obscures a substantial portion of the character, though the canvas, character, controls, and movement remain rendered and diagnostics confirm the state transitions.
- The large production JS chunk warning remains a performance risk unrelated to this attribution-only task.

## Review Fix (fresh QA after evidence rejection)

No product or attribution code was changed. The committed attribution remains `b72bfc1`.

### Commands and environment

```powershell
cd C:\Users\hjj\.codex\skills\playwright-skill
node -e "require('./lib/helpers').detectDevServers().then(s => console.log(JSON.stringify(s)))"
# Found ["http://localhost:5173"]
$env:TARGET_URL='http://localhost:5173'
$env:QA_OUT="$env:TEMP/shinchan-task4-review"
node run.js "$env:TEMP/playwright-test-shinchan-review.js"
git diff --exit-code 5aa3e1c b72bfc1 -- src/components/scene/FollowCamera.tsx src/components/scene/cameraControls.ts src/components/scene/playerMovement.ts
# exit 0
```

The fresh visible-Chromium QA ran at desktop 1440×900 and mobile/touch 390×844. The complete first review run exited 0 in 118.5 seconds. A second screenshot-focused visible run used software WebGL (`--use-angle=swiftshader --enable-unsafe-swiftshader --enable-webgl`) and wrote to `%TEMP%\shinchan-task4-review-safe`; it timed out while beginning mobile capture because software rendering was extremely slow, but its completed desktop files were retained and individually viewed.

### Cubone and Cat rendered movement

All coordinates below are `[x,y,z]` from `window.__THREE_GAME_DIAGNOSTICS__`. Each character was captured before input and after release/settling; “during” was sampled while D was held.

| Viewport / character | Before | During input | After settling | Result |
| --- | --- | --- | --- | --- |
| Desktop Cubone | `[0,0,3.6]`, moving false, grounded true | `[1.44,0,3.6]`, moving true, grounded true | `[1.68,0,3.6]`, moving false, grounded true | position changed; rendered before/settled |
| Desktop Cat | `[1.68,0,3.6]`, moving false, grounded true | `[3.12,0,3.6]`, moving true, grounded true | `[3.36,0,3.6]`, moving false, grounded true | position changed; rendered before/settled |
| Mobile Cubone | `[0,0,3.6]`, moving false, grounded true | `[1.83408,0,3.6]`, moving true, grounded true | `[1.83408,0,3.6]`, moving false, grounded true | position changed; rendered before/settled |
| Mobile Cat | `[1.83408,0,3.6]`, moving false, grounded true | `[3.66768,0,3.6]`, moving true, grounded true | `[3.90768,0,3.6]`, moving false, grounded true | position changed; rendered before/settled |

Screenshots: `%TEMP%\shinchan-task4-review\{desktop,mobile}-{cubone,cat}-{before,settled}.png`. The individually viewed desktop software-rendered alternatives are `%TEMP%\shinchan-task4-review-safe\desktop-{cubone,cat}-{before,after}.png`. The narrow mobile HUD obscures much of the player but diagnostics and visible portions confirm rendering; this is reported as a limitation, not hidden.

### Camera evidence

Code proof: comparing the pre-feature commit `5aa3e1c` to attribution HEAD `b72bfc1` gives exit 0 and no diff for `FollowCamera.tsx`, `cameraControls.ts`, or `playerMovement.ts`. Relevant unchanged ranges are `FollowCamera.tsx:86-102` (each frame derives desired camera position/look-at from the player target and smooths toward it), `cameraControls.ts:19-32` (orbit offset and camera-relative direction), and `playerMovement.ts:57-95` (movement/jump integration).

Rendered proof: in the complete desktop run the player moved from world Z `3.6` to `-14.76` while follow framing continued. Long travel entered/placed the camera behind the Welcome Tent, so those late frames are world-geometry occlusion rather than a camera-regression proof. The shorter software-rendered anchor pair stayed near spawn. A deterministic pixel scan of Shinchan's red shirt (`R>180,G<90,B<90`, central canvas crop) measured center `(721,421)` before and `(709,451.5)` after: a 12 px horizontal and 30.5 px vertical change within a 1440×900 canvas while the world position changed. Pose/orientation changed the shirt silhouette, so this supports stable follow framing but is explicitly not a claim of numerical camera invariance. Files: `%TEMP%\shinchan-task4-review-safe\desktop-anchor-{before,after}.png`.

### Animation/state evidence

The complete run recorded two timed samples/screenshots per state at both viewports:

| State | Desktop diagnostics | Mobile diagnostics | Rendered observation |
| --- | --- | --- | --- |
| Idle A/B | same `[3.36,0,3.6]`, grounded, not moving | same `[3.90768,0,3.6]`, grounded, not moving | stationary idle pose |
| Walk A/B | Z `2.88 → -0.96`, grounded, moving | Z `2.88 → -1.368`, grounded, moving | visibly different leg/arm poses across timed frames |
| Run A/B | Z `-4.44 → -10.20`, grounded, moving | Z `-5.418 → -12.317`, grounded, moving | faster displacement and visibly different running poses |
| Jump A/B | Y `1.01 → 0`, airborne then landed | Y `0.852 → 0`, airborne then landed | airborne/landing pose pair |

Files: `%TEMP%\shinchan-task4-review\{desktop,mobile}-shinchan-{idle,walk,run,jump}-{a,b}.png`; artifact-free desktop selections from the second run are `%TEMP%\shinchan-task4-review-safe\desktop-idle-b.png`, `desktop-walk-a.png`, `desktop-walk-b.png`, `desktop-run-a.png`, `desktop-jump-a.png`, and `desktop-jump-b.png`. The app does not expose action names, so evidence remains input + diagnostics + visible pose changes rather than direct `AnimationAction` introspection.

### Black-region investigation

Every cited screenshot was opened with the image viewer. The earlier black rectangles are capture/compositor artifacts, not a game render defect: they intermittently replace arbitrary rectangular portions of both DOM text/cards and the WebGL canvas, move/disappear between consecutive captures, and do not correspond to scene geometry. The complete run reported zero console errors/page errors and healthy WebGL 2 (`contextLost:false`, ANGLE Intel HD Graphics 4600). The software-WebGL retry still produced intermittent rectangles in some captures, confirming the issue is in visible-window screenshot composition rather than a lost WebGL context. Artifact-free desktop frames listed above were visually verified; some mobile frames are artifact-free but heavily obscured by the legitimate responsive HUD. No product edit is justified by the black captures.

### Confirmed product concern: Shinchan scale

User feedback identifies the animated model as too large, and the rendered evidence confirms it. In the artifact-free 1440×900 `desktop-anchor-before.png`, the whole Shinchan silhouette is approximately 427 px tall (about 47% of canvas height), while the settled Cubone and Cat silhouettes in comparable desktop frames are approximately 102 px and 124 px tall. This makes Shinchan roughly 3.4–4.2× their on-screen height. A red-shirt threshold independently measured a 191×185 px shirt region, already taller than either complete alternate character. Recommendation for the dedicated implementation fix: reduce `SHINCHAN_MODEL_SCALE` by an initial factor near `0.25–0.29` (current `0.0058` implies approximately `0.00145–0.00168`), then render against Cubone/Cat and tune to equal perceived height. This task intentionally does not modify product code.

### Conclusions and remaining risks

- Cubone and Cat movement is now evidenced on both desktop and mobile with before/during/settled diagnostics and screenshots.
- Camera code paths are unchanged and short-path rendered framing remains approximately stable; no unmeasured numerical invariance is claimed.
- Shinchan idle/walk/run/jump transitions have paired diagnostic and pose evidence, with artifact-free desktop state screenshots available.
- Real defect for follow-up: animated Shinchan is substantially oversized.
- Remaining QA limitation: visible Playwright screenshot composition is intermittently corrupted on this Windows/Intel GPU setup, and the mobile HUD substantially obscures the character.

## Final Scale Recheck (commit `be4874c`)

This is a QA-only recheck after `SHINCHAN_MODEL_SCALE` changed to `0.0016`. No product code was edited.

### Commands

```powershell
cd C:\Users\hjj\.codex\skills\playwright-skill
node -e "require('./lib/helpers').detectDevServers().then(s=>console.log(JSON.stringify(s)))"
# Found ["http://localhost:5173"]
$env:TARGET_URL='http://localhost:5173'
$env:QA_OUT="$env:TEMP/shinchan-scale-recheck"
node run.js "$env:TEMP/playwright-test-scale-recheck.js"
node run.js "$env:TEMP/playwright-test-shinchan-directions.js"
```

Both scripts used visible Chromium, parameterized the URL, added a cache-busting query string to load the latest Vite module, and exited 0. Artifacts are outside the repository at `C:\Users\hjj\AppData\Local\Temp\shinchan-scale-recheck`.

### Scale measurement

The same whole-silhouette visual bounding method used for the prior approximately 427 px measurement was applied to the artifact-free 1440×900 captures at the identical spawn and camera:

| Character | Screenshot | Approximate whole-model pixel height |
| --- | --- | ---: |
| Cubone | `desktop-cubone.png` | 91 px |
| Cat | `desktop-cat.png` (model region readable despite unrelated compositor blocks) | 112 px |
| Shinchan | `desktop-idle-1.png` | 118 px |

Shinchan decreased from approximately 427 px to 118 px (72.4% reduction, or 0.276×), matching the scale ratio `0.0016 / 0.0058 = 0.276`. It is now about 5% taller than Cat and 30% taller than Cubone instead of 3.4–4.2× taller. Scale is materially corrected and within the selectable-character range; final aesthetic parity could tune slightly lower, but there is no remaining severe size defect.

### State and mobile smoke evidence

Desktop diagnostics: idle `[0,0,3.6]`, grounded/not moving; walk `[0,0,2.64]`, grounded/moving; run `[0,0,-3.12]`, grounded/moving; jump `[0,1.01,-10.56]`, airborne/not moving. Mobile diagnostics: idle `[0,0,3.6]`; walk `[0,0,2.4336]`, grounded/moving; run `[0,0,-2.01408]`, grounded/moving; jump `[0,0.71933,-9.1752]`, airborne. Both viewport runs captured zero console errors and zero uncaught page errors.

Individually viewed, artifact-free desktop captures include `desktop-idle-1.png`, `desktop-walk-1.png`, `desktop-run-1.png`, plus all four direction files below. `desktop-jump-1.png` itself is capture-artifact-free, but the player is hidden by the Welcome Tent because screenshot overhead allowed excessive forward travel; the airborne diagnostic is the reliable jump evidence. Mobile `mobile-idle-1.png` and `mobile-walk-1.png` visibly render the resized model, although the existing Daily Quests HUD still obscures much of it.

### Four-direction acceptance check — FAILED

Each direction started fresh at `[0,0,3.6]`, was sampled while moving, then after key release. Position integration is correct, but the authored model faces exactly opposite its travel direction in every inspected artifact-free screenshot.

| Input | During / after position | Expected heading | Observed visual heading | Result |
| --- | --- | --- | --- | --- |
| W / up | during Z `2.88`; after Z `1.09248` | away from camera / toward screen top | face visible, facing camera/screen down | **Fail: reversed 180°** |
| S / down | during Z `4.32`; after Z `6.07968` | toward camera / screen down | back of head visible, facing screen up | **Fail: reversed 180°** |
| A / left | during X `-0.96`; after X `-2.30976` | screen left | face/profile points screen right | **Fail: reversed 180°** |
| D / right | during X `0.96`; after X `2.69664` | screen right | face/profile points screen left | **Fail: reversed 180°** |

Screenshots: `desktop-direction-up.png`, `desktop-direction-down.png`, `desktop-direction-left.png`, and `desktop-direction-right.png`. All four are visually readable and free of the prior black capture rectangles. Each direction run had zero console/page errors.

Conclusion: scale recheck passes, animation diagnostics pass, and mobile smoke passes, but final rendered acceptance **fails** due to the 180-degree facing-axis defect. `CHARACTER_VISUALS.shinchan.forwardRotationY` is currently `Math.PI`; the evidence calls for removing that wrapper flip (`0`) and then repeating W/S/A/D QA. No corrective product edit was made in this QA task.

Remaining risks: the visible Playwright compositor can still corrupt occasional unrelated captures, mobile HUD occlusion remains, and jump capture timing should be shortened in the post-rotation verification.

## FINAL ACCEPTANCE (commit `904c4a7`)

**Result: PASS.** QA used the detected `http://localhost:5173` with cache-busting reloads, visible Chromium, desktop 1440×900 and mobile 390×844. Commands were `node run.js %TEMP%\playwright-test-shinchan-directions.js`, `node run.js %TEMP%\playwright-test-scale-recheck.js`, and `node run.js %TEMP%\playwright-test-final-landings.js`, with `TARGET_URL` parameterized. Screenshots are in `C:\Users\hjj\AppData\Local\Temp\shinchan-final-acceptance`.

| Check | Evidence | Result |
| --- | --- | --- |
| Scale | Shinchan remains approximately 118 px tall versus Cat 112 px and Cubone 91 px at spawn | Pass: peer footprint |
| Idle | `[0,0,3.6]`, grounded true, moving false; visible idle model | Pass |
| W/up | Z `3.6 → 2.88 → 1.20`; screenshot shows back facing screen-up | Pass, no moonwalk |
| S/down | Z `3.6 → 4.32 → 6.00`; screenshot shows face toward screen-down | Pass, no moonwalk |
| A/left | X `0 → -0.72 → -2.436`; left-facing profile | Pass, no moonwalk |
| D/right | X `0 → 0.814 → 2.780`; right-facing profile | Pass, no moonwalk |
| Run | Shift+W advances to Z `-3.36` versus walking sample Z `2.64`; distinct run pose visible | Pass |
| Stationary jump/land | airborne Y `0.595`, grounded false; landed Y `0`, grounded true/moving false | Pass |
| Moving jump/land | airborne Y `0.32`, moving true; landed Y `0`, grounded true/moving true; release returns moving false | Pass |
| Cubone/Cat | each rendered at spawn and moved right (Cubone X `0→0.72`, Cat `0.72→1.44`) | Pass |
| Camera | `git diff --exit-code 904c4a7^ 904c4a7` for FollowCamera/cameraControls/playerMovement = 0; follow framing remains player-centered while world position changes | Pass |
| Mobile | corrected-scale Shinchan rendered; walk/run/jump and Cubone/Cat switching diagnostics succeeded | Pass; HUD still obscures part of player |
| Runtime | zero console/page/model/animation errors in all runs; framework overlay count 0 | Pass |

Artifact-free inspected files include `desktop-direction-{up,down,left,right}.png`, `desktop-idle-1.png`, `desktop-walk-1.png`, `desktop-run-1.png`, and `desktop-final-landed-idle.png`. The four direction screenshots visually prove the rotation fix: W shows the back, S the face, A a left-facing profile, and D a right-facing profile. Natural lamp/tent occlusion in some travel frames is scene geometry, not compositor corruption. No product files were edited by this QA.

## Final-Head Fallback-Restructure Smoke (`74fda1f`)

PASS at `http://localhost:5173` (desktop 1440×900, visible Chromium, cache-busting reload). Command: `TARGET_URL=http://localhost:5173 QA_OUT=%TEMP%/shinchan-final-head-smoke node run.js %TEMP%/playwright-final-head-smoke.js`. The normal asset path rendered the authored Shinchan model at the corrected peer footprint (approximately 118 px; no fallback appearance). Idle was grounded/stationary at `[0,0,3.6]`. Direction samples remained correct: W decreased Z (`3.6→2.987`, back/up-facing), S increased Z (`1.696→1.936`, face/down-facing), A decreased X (`0→-0.448`, left profile), and D increased X (`-1.956→-1.716`, right profile). Shift+W produced moving run state; jump reached Y `0.32`/grounded false and landed at Y `0`/grounded true/moving false. Console errors, page errors, model/animation errors, and framework overlays were all zero. Files: `C:\Users\hjj\AppData\Local\Temp\shinchan-final-head-smoke\head-{up,down,left,right}.png` and `head-landed.png`. The up/left frames and landed capture were artifact-free on inspection; intermittent compositor blocks recurred in unrelated UI regions of down/right captures, but did not cover the model or directional evidence. The prior fully artifact-free direction set remains corroborating evidence. No product edit was made.

## Post-Final-Fix Repository Verification

Verified HEAD: `904c4a7124d23d1661b3af781e550955cc30cb3a`.

The full assertion loop (`$tests=rg --files src -g '*.test.mjs'; foreach ($test in $tests) { node --experimental-strip-types $test; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }`) exited 0 with `FINAL_TEST_FILES_PASSED=30`.

`npm run build` exited 0. Vite transformed 635 modules and built in 1.35s. The generated JavaScript was `dist/assets/index-BpMME688.js` at 1,302.85 kB (gzip 360.79 kB). The only warning was the existing advisory for chunks larger than 500 kB.
