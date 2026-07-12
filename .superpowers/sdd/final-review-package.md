# Commit list
```
74fda1f fix: keep Shinchan fallback visible
3005ea9 fix: harden Shinchan animation renderer
904c4a7 fix: align Shinchan facing with movement
be4874c fix: correct Shinchan character scale
b72bfc1 docs: credit animated Shinchan model
47a1dff test: update Shinchan visual expectations
6906e43 feat: animate Shinchan movement
3156e69 fix: type shinchan animation state prop
764981c feat: expose player animation state
f7a9edc test: define character animation states
```

# Diff stat
```
 .superpowers/sdd/final-fixes-report.md             | 154 +++++++++++++++++++++
 ASSET_CREDITS.md                                   |   2 +-
 src/components/scene/Player.tsx                    |  37 ++++-
 src/components/scene/characterAnimation.test.mjs   |   8 ++
 src/components/scene/characterAnimation.ts         |  13 ++
 src/components/scene/characterSelection.test.mjs   |   2 +-
 src/components/scene/characterVisuals.test.mjs     |   2 +-
 src/components/scene/characterVisuals.ts           |   6 +-
 src/components/scene/models/LowPolyModel.tsx       |   2 +-
 src/components/scene/models/ShinchanModel.tsx      |  57 ++++++--
 .../scene/models/shinchanAnimation.test.mjs        |  17 +++
 src/components/scene/models/shinchanAnimation.ts   |   8 ++
 .../models/shinchanRendererContracts.test.mjs      |  27 ++++
 13 files changed, 310 insertions(+), 25 deletions(-)
```

# Full diff
```diff
diff --git a/.superpowers/sdd/final-fixes-report.md b/.superpowers/sdd/final-fixes-report.md
new file mode 100644
index 0000000..739369f
--- /dev/null
+++ b/.superpowers/sdd/final-fixes-report.md
@@ -0,0 +1,154 @@
+# Shinchan final fixes ¡ª TDD and verification report
+
+Date: 2026-07-12 (Asia/Kuala_Lumpur)
+
+## Scope
+
+- Restore an error boundary and fallback geometry around the inner animated Shinchan GLTF loader, reset by model URL.
+- Dispatch Player animation state only on actual transitions, including scene-reset and blocked-input paths.
+- Extract and test pure Shinchan animation playback configuration.
+- Preserve the existing missing-action guard, model scale, forward rotation, movement/camera semantics, clip names, other characters, and attribution.
+
+## RED evidence
+
+Command:
+
+```powershell
+node --experimental-strip-types src/components/scene/models/shinchanAnimation.test.mjs
+node --experimental-strip-types src/components/scene/models/shinchanRendererContracts.test.mjs
+```
+
+Observed exit code: `1`.
+
+- `shinchanAnimation.test.mjs` failed with `ERR_MODULE_NOT_FOUND` for the deliberately not-yet-created `shinchanAnimation.ts` helper.
+- `shinchanRendererContracts.test.mjs` failed with `AssertionError: Shinchan model load failures are caught by an error boundary`; the source did not contain `ModelErrorBoundary`.
+
+These were the expected failures for the two missing renderer contracts before production changes.
+
+## GREEN evidence
+
+Focused new tests:
+
+```powershell
+node --experimental-strip-types src/components/scene/models/shinchanAnimation.test.mjs
+node --experimental-strip-types src/components/scene/models/shinchanRendererContracts.test.mjs
+```
+
+Observed exit code: `0`.
+
+Named regression set:
+
+```powershell
+node --experimental-strip-types src/components/scene/characterAnimation.test.mjs
+node --experimental-strip-types src/components/scene/characterVisuals.test.mjs
+node --experimental-strip-types src/components/scene/characterSelection.test.mjs
+node --experimental-strip-types src/components/scene/playerMovement.test.mjs
+node --experimental-strip-types src/components/scene/models/shinchanAnimation.test.mjs
+node --experimental-strip-types src/components/scene/models/shinchanRendererContracts.test.mjs
+```
+
+Observed exit code: `0`.
+
+## Final verification evidence
+
+Full discovered Node assertion loop:
+
+```powershell
+$tests = Get-ChildItem -Path src -Recurse -Filter '*.test.mjs' | Sort-Object FullName
+foreach ($test in $tests) {
+  node --experimental-strip-types $test.FullName
+  if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
+}
+```
+
+Observed: `Discovered 32 tests`, `PASS 32/32`, exit code `0`.
+
+Production build:
+
+```powershell
+npm run build
+```
+
+Observed exit code: `0`; TypeScript build and Vite production build completed, with 636 modules transformed. Vite emitted the pre-existing advisory that the main minified chunk exceeds 500 kB (`1,304.18 kB`, gzip `361.01 kB`).
+
+Diff validation:
+
+```powershell
+git diff --check
+```
+
+Observed exit code: `0`; only Git line-ending conversion warnings were printed.
+
+## Implementation notes
+
+- Exported and reused the existing generic `ModelErrorBoundary` from `LowPolyModel` instead of duplicating boundary behavior.
+- `ShinchanModel` now owns the boundary; `LoadedShinchanModel` owns `useGLTF`, cloning, animations, and the existing safe missing-action lookup.
+- Restored `ShinchanFallback` geometry and applied the existing Shinchan forward rotation and `SHINCHAN_MODEL_SCALE` wrapper.
+- `getShinchanPlaybackConfig` specifies jump as `LoopOnce`, one repetition, clamped; idle/walk/run use `LoopRepeat`, infinite repetitions, unclamped.
+- `lastAnimationStateRef` gates `setAnimationState`, and the same transition helper is used for movement, scene reset, and blocked input.
+
+## Remaining concern
+
+- The production bundle-size warning remains; it is unrelated to these fixes and was not changed.
+
+## Final re-review: visible fallback scale
+
+### RED
+
+The renderer source contract was strengthened to inspect the bodies of `LoadedShinchanModel` and `ShinchanFallback` separately. It requires the loaded rig to retain `scale={SHINCHAN_MODEL_SCALE}` and rejects any `SHINCHAN_MODEL_SCALE` reference in the fallback body.
+
+Command:
+
+```powershell
+node --experimental-strip-types src/components/scene/models/shinchanRendererContracts.test.mjs
+```
+
+Observed exit code: `1` with:
+
+```text
+AssertionError [ERR_ASSERTION]: fallback geometry remains visible at its authored unit scale
+actual: function ShinchanFallback() { ... scale={SHINCHAN_MODEL_SCALE} ... }
+expected: /SHINCHAN_MODEL_SCALE/
+operator: doesNotMatch
+```
+
+This was the expected failure: unit-authored fallback primitives were being multiplied by the GLB rig scale `0.0016`.
+
+### GREEN
+
+The fallback wrapper's scale was removed while the identical loaded-rig wrapper retained `SHINCHAN_MODEL_SCALE`. The first production edit matched the wrong identical line; the strengthened test rejected it with `only the loaded rig uses the GLB authoring scale`. The function-scoped correction then passed.
+
+Commands:
+
+```powershell
+node --experimental-strip-types src/components/scene/models/shinchanRendererContracts.test.mjs
+node --experimental-strip-types src/components/scene/models/shinchanAnimation.test.mjs
+node --experimental-strip-types src/components/scene/characterAnimation.test.mjs
+node --experimental-strip-types src/components/scene/characterVisuals.test.mjs
+node --experimental-strip-types src/components/scene/characterSelection.test.mjs
+node --experimental-strip-types src/components/scene/playerMovement.test.mjs
+```
+
+Observed exit code: `0` with no assertion output.
+
+### Final verification
+
+Full discovered test loop:
+
+```text
+Discovered 32 tests
+PASS 32/32
+Exit code: 0
+```
+
+Production build:
+
+```text
+> tsc -b && vite build
+? 636 modules transformed.
+dist/assets/index-D_bnjcQo.js  1,304.17 kB ©¦ gzip: 361.01 kB
+? built in 1.96s
+Exit code: 0
+```
+
+The existing Vite chunk-size advisory remains unrelated. Normal Shinchan rendering retains the exact `SHINCHAN_MODEL_SCALE` and forward rotation; animation lookup and playback behavior are unchanged. Fallback geometry now renders at its former authored unit size.
diff --git a/ASSET_CREDITS.md b/ASSET_CREDITS.md
index d2cf12e..72b9374 100644
--- a/ASSET_CREDITS.md
+++ b/ASSET_CREDITS.md
@@ -11,21 +11,21 @@ The app loads all 3D models from `public/models` through `@react-three/drei` `us
 | `public/models/tree-pine.glb` | `D:\Coding\LowPolyModels\Kenney_Fantasy_Town\Models\GLB format\tree-high.glb` | Kenney Fantasy Town, CC0 1.0. |
 | `public/models/gallery-frame.glb` | `D:\Coding\LowPolyModels\Kenney_Fantasy_Town\Models\GLB format\wall-window-shutters.glb` | Kenney Fantasy Town, CC0 1.0; closest local match for a gallery frame. |
 | `public/models/Textures/colormap.png` | `D:\Coding\LowPolyModels\Kenney_Fantasy_Town\Models\GLB format\Textures\colormap.png` | Shared texture required by the Kenney GLB files. |
 | `public/models/windmill.glb` | `D:\Coding\LowPolyModels\Kenney_Fantasy_Town\Models\GLB format\windmill.glb` | Kenney Fantasy Town, CC0 1.0. |
 | `public/models/watermill.glb` | `D:\Coding\LowPolyModels\Kenney_Fantasy_Town\Models\GLB format\watermill.glb` | Kenney Fantasy Town, CC0 1.0. |
 | `public/models/stall-basic.glb` | `D:\Coding\LowPolyModels\Kenney_Fantasy_Town\Models\GLB format\stall.glb` | Kenney Fantasy Town, CC0 1.0. |
 | `public/models/stall-red.glb` | `D:\Coding\LowPolyModels\Kenney_Fantasy_Town\Models\GLB format\stall-red.glb` | Kenney Fantasy Town, CC0 1.0. |
 | `public/models/stall-green.glb` | `D:\Coding\LowPolyModels\Kenney_Fantasy_Town\Models\GLB format\stall-green.glb` | Kenney Fantasy Town, CC0 1.0. |
 | `public/models/stall-bench.glb` | `D:\Coding\LowPolyModels\Kenney_Fantasy_Town\Models\GLB format\stall-bench.glb` | Kenney Fantasy Town, CC0 1.0. |
 | `public/models/cubone.glb` | `D:\Coding\LowPolyModels\MainCharacter\Cubone.glb` | User-provided local model. |
-| `public/models/shinchan.glb` | `D:\Coding\LowPolyModels\MainCharacter\shinchan.glb` | User-provided local model. |
+| `public/models/shinchan.glb` | `D:\Coding\LowPolyModels\MainCharacter\shinchan.glb` / [Shinchan on Sketchfab](https://sketchfab.com/3d-models/shinchan-104d8e53f1034201bac4a8f0aa999ab8) | Animated Shinchan model used by the controller example; user-provided local model. |
 | `public/models/camping-collection.glb` | `D:\Coding\LowPolyModels\Camping Asset Collection\Camping Asset Collection.glb` | User-provided local model. |
 | `public/models/campfire.glb` | `D:\Coding\LowPolyModels\OTherMixedAssets\Campfire.glb` | User-provided local model. |
 | `public/models/park-info-board.glb` | `D:\Coding\LowPolyModels\OTherMixedAssets\Park Info Board.glb` | User-provided local model. |
 | `public/models/town-center.glb` | `D:\Coding\LowPolyModels\OTherMixedAssets\Town Center.glb` | User-provided local model. |
 | `public/models/market-stalls.glb` | `D:\Coding\LowPolyModels\OTherMixedAssets\Market Stalls.glb` | User-provided local model. |
 | `public/models/house.glb` | `D:\Coding\LowPolyModels\House\House.glb` | User-provided local model for the town house portal. |
 | `public/models/jasons-isometric-room.glb` | `D:\Coding\LowPolyModels\House\Jason's Isometric Room.glb` | User-provided local model for the room scene. |
 | `public/models/small-barn.fbx` | `D:\Coding\LowPolyModels\Farm Buildings by Quaternius\FBX\SmallBarn.fbx` | Quaternius farm building asset. |
 | `public/models/cow.fbx` | `D:\Coding\LowPolyModels\Animals\Cow.glb\Cow.fbx` | User-provided local animal model. |
 | `public/models/sheep.fbx` | `D:\Coding\LowPolyModels\Animals\Sheep.glb\Sheep.fbx` | User-provided local animal model. |
diff --git a/src/components/scene/Player.tsx b/src/components/scene/Player.tsx
index 2ee7e89..7ca1861 100644
--- a/src/components/scene/Player.tsx
+++ b/src/components/scene/Player.tsx
@@ -1,20 +1,21 @@
-import { forwardRef, useEffect, useRef, type Ref } from "react";
+import { forwardRef, useEffect, useRef, useState, type Ref } from "react";
 import { useFrame } from "@react-three/fiber";
 import { MathUtils, type Group } from "three";
 import { getHotspotsForScene } from "../../data/hotspots";
 import { getTownVisitAreas, TOWN_MOVEMENT_BOUNDS, townPlayerSpawn } from "../../data/townLayout";
 import { useEditorStore } from "../../editor/editorStore";
 import { recordQuestEvent } from "../../game/questStore";
 import { useGameStore } from "../../store/gameStore";
 import { useAdminLayoutStore } from "../../store/adminLayoutStore";
 import { getNextCharacterId } from "./characterSelection";
+import { getCharacterAnimationState, type CharacterAnimationState } from "./characterAnimation";
 import { createMovementState, isPlayerInputBlocked, updatePlayerMovement, type MovementBounds } from "./playerMovement";
 import { CharacterModel } from "./models/CharacterModel";
 import { CatPlayerModel } from "./models/CatPlayerModel";
 import { ShinchanModel } from "./models/ShinchanModel";
 
 declare global {
   interface Window {
     __THREE_GAME_DIAGNOSTICS__?: {
       activeCharacterId: "cubone" | "cat" | "shinchan";
       activeScene: "town" | "room";
@@ -29,28 +30,36 @@ export const Player = forwardRef<Group>(function Player(_, ref) {
   const localRef = useRef<Group>(null);
   const visualRef = useRef<Group>(null);
   const pressedKeys = useRef(new Set<string>());
   const jumpQueuedRef = useRef(false);
   const cameraYawRef = useRef(useGameStore.getState().cameraYaw);
   const movementStateRef = useRef(createMovementState());
   const lastNearHotspot = useRef<string | null>(null);
   const activeVisitAreas = useRef(new Set<string>());
   const lastJumpRequestId = useRef(useGameStore.getState().jumpRequestId);
   const lastSceneChangeId = useRef(useGameStore.getState().sceneChangeId);
+  const lastAnimationStateRef = useRef<CharacterAnimationState>("idle");
   const activeCharacterId = useGameStore((state) => state.activeCharacterId);
   const activeScene = useGameStore((state) => state.activeScene);
   const sceneChangeId = useGameStore((state) => state.sceneChangeId);
   const sceneSpawnPosition = useGameStore((state) => state.sceneSpawnPosition);
   const setPlayerPosition = useGameStore((state) => state.setPlayerPosition);
   const setNearHotspotId = useGameStore((state) => state.setNearHotspotId);
   const touchInput = useGameStore((state) => state.touchInput);
   const jumpRequestId = useGameStore((state) => state.jumpRequestId);
+  const [animationState, setAnimationState] = useState<CharacterAnimationState>("idle");
+
+  const dispatchAnimationState = (nextState: CharacterAnimationState) => {
+    if (lastAnimationStateRef.current === nextState) return;
+    lastAnimationStateRef.current = nextState;
+    setAnimationState(nextState);
+  };
 
   useEffect(() => {
     const handleKeyDown = (event: KeyboardEvent) => {
       if (useEditorStore.getState().mode === "build" || isPlayerInputBlocked(useGameStore.getState().activeModalId)) {
         pressedKeys.current.clear();
         jumpQueuedRef.current = false;
         return;
       }
 
       pressedKeys.current.add(event.code);
@@ -109,81 +118,89 @@ export const Player = forwardRef<Group>(function Player(_, ref) {
 
     if (lastSceneChangeId.current !== sceneChangeId) {
       lastSceneChangeId.current = sceneChangeId;
       group.position.set(sceneSpawnPosition[0], sceneSpawnPosition[1], sceneSpawnPosition[2]);
       movementStateRef.current = createMovementState();
       pressedKeys.current.clear();
       jumpQueuedRef.current = false;
       lastNearHotspot.current = null;
       activeVisitAreas.current.clear();
       setNearHotspotId(null);
+      dispatchAnimationState("idle");
     }
 
     if (useEditorStore.getState().mode === "build" || isPlayerInputBlocked(useGameStore.getState().activeModalId)) {
       pressedKeys.current.clear();
       jumpQueuedRef.current = false;
+      dispatchAnimationState("idle");
       window.__THREE_GAME_DIAGNOSTICS__ = {
         activeCharacterId,
         activeScene,
         playerPosition: [group.position.x, group.position.y, group.position.z],
         isGrounded: movementStateRef.current.isGrounded,
         isMoving: false,
       };
       return;
     }
 
     const keys = pressedKeys.current;
     let x = touchInput.x;
     let z = touchInput.z;
 
     if (keys.has("KeyA") || keys.has("ArrowLeft")) x -= 1;
     if (keys.has("KeyD") || keys.has("ArrowRight")) x += 1;
     if (keys.has("KeyW") || keys.has("ArrowUp")) z -= 1;
     if (keys.has("KeyS") || keys.has("ArrowDown")) z += 1;
+    const isSprinting = keys.has("ShiftLeft") || keys.has("ShiftRight");
 
     const hasTouchJump = jumpRequestId !== lastJumpRequestId.current;
     if (hasTouchJump) {
       lastJumpRequestId.current = jumpRequestId;
     }
 
     const movement = updatePlayerMovement({
       delta: Math.min(delta, 0.05),
       yaw: cameraYawRef.current,
       input: {
         x,
         z,
-        sprint: keys.has("ShiftLeft") || keys.has("ShiftRight"),
+        sprint: isSprinting,
         jump: jumpQueuedRef.current || hasTouchJump,
       },
       position: group.position,
       rotationY: group.rotation.y,
       state: movementStateRef.current,
       bounds: MOVEMENT_BOUNDS_BY_SCENE[activeScene],
     });
     jumpQueuedRef.current = false;
     movementStateRef.current = movement.state;
     group.position.set(movement.position.x, movement.position.y, movement.position.z);
     group.rotation.y = movement.rotationY;
+    const nextAnimationState = getCharacterAnimationState({
+      isGrounded: movement.isGrounded,
+      isMoving: movement.isMoving,
+      isSprinting,
+    });
+    dispatchAnimationState(nextAnimationState);
     window.__THREE_GAME_DIAGNOSTICS__ = {
       activeCharacterId,
       activeScene,
       playerPosition: [group.position.x, group.position.y, group.position.z],
       isGrounded: movement.isGrounded,
       isMoving: movement.isMoving,
     };
 
     const visual = visualRef.current;
     if (visual) {
       const targetBob = movement.isMoving && movement.isGrounded ? Math.sin(state.clock.elapsedTime * 11) * 0.035 : 0;
-      const targetWave = activeCharacterId === "shinchan" && movement.isMoving ? Math.sin(state.clock.elapsedTime * 9) * 0.1 : 0;
       visual.position.y = MathUtils.damp(visual.position.y, targetBob, 16, delta);
-      visual.rotation.z = MathUtils.damp(visual.rotation.z, targetWave, 14, delta);
+      visual.rotation.z = MathUtils.damp(visual.rotation.z, 0, 14, delta);
     }
 
     setPlayerPosition([group.position.x, group.position.y, group.position.z]);
     const townOverrides = useAdminLayoutStore.getState().content.overrides;
     recordLocationVisits(activeScene, group.position.x, group.position.z, activeVisitAreas.current, townOverrides);
 
     let closestId: string | null = null;
     let closestDistance = Infinity;
     for (const hotspot of getHotspotsForScene(activeScene, townOverrides)) {
       const dx = hotspot.position[0] - group.position.x;
@@ -197,21 +214,21 @@ export const Player = forwardRef<Group>(function Player(_, ref) {
 
     if (closestId !== lastNearHotspot.current) {
       lastNearHotspot.current = closestId;
       setNearHotspotId(closestId);
     }
   });
 
   return (
     <group ref={mergeRefs(localRef, ref)} position={townPlayerSpawn}>
       <group ref={visualRef} scale={0.86}>
-        <ActiveCharacterModel characterId={activeCharacterId} />
+        <ActiveCharacterModel characterId={activeCharacterId} animationState={animationState} />
       </group>
     </group>
   );
 });
 
 const MOVEMENT_BOUNDS_BY_SCENE: Record<"town" | "room", MovementBounds> = {
   town: TOWN_MOVEMENT_BOUNDS,
   room: { minX: -3.4, maxX: 3.5, minZ: -2.15, maxZ: 4.1 },
 };
 
@@ -231,23 +248,29 @@ function recordLocationVisits(
     const isInside = Math.hypot(area.x - x, area.z - z) <= area.radius;
     if (isInside && !activeVisitAreas.has(area.id)) {
       activeVisitAreas.add(area.id);
       recordQuestEvent("VISIT_LOCATION", 1, { id: area.id });
     } else if (!isInside) {
       activeVisitAreas.delete(area.id);
     }
   }
 }
 
-function ActiveCharacterModel({ characterId }: { characterId: "cubone" | "cat" | "shinchan" }) {
+function ActiveCharacterModel({
+  characterId,
+  animationState,
+}: {
+  characterId: "cubone" | "cat" | "shinchan";
+  animationState: CharacterAnimationState;
+}) {
   if (characterId === "shinchan") {
-    return <ShinchanModel />;
+    return <ShinchanModel animationState={animationState} />;
   }
 
   if (characterId === "cat") {
     return <CatPlayerModel />;
   }
 
   return <CharacterModel />;
 }
 
 function mergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
diff --git a/src/components/scene/characterAnimation.test.mjs b/src/components/scene/characterAnimation.test.mjs
new file mode 100644
index 0000000..b90b566
--- /dev/null
+++ b/src/components/scene/characterAnimation.test.mjs
@@ -0,0 +1,8 @@
+import assert from "node:assert/strict";
+import { getCharacterAnimationState } from "./characterAnimation.ts";
+
+assert.equal(getCharacterAnimationState({ isGrounded: true, isMoving: false, isSprinting: false }), "idle");
+assert.equal(getCharacterAnimationState({ isGrounded: true, isMoving: true, isSprinting: false }), "walk");
+assert.equal(getCharacterAnimationState({ isGrounded: true, isMoving: true, isSprinting: true }), "run");
+assert.equal(getCharacterAnimationState({ isGrounded: false, isMoving: false, isSprinting: false }), "jump");
+assert.equal(getCharacterAnimationState({ isGrounded: false, isMoving: true, isSprinting: true }), "jump");
diff --git a/src/components/scene/characterAnimation.ts b/src/components/scene/characterAnimation.ts
new file mode 100644
index 0000000..a5ecc32
--- /dev/null
+++ b/src/components/scene/characterAnimation.ts
@@ -0,0 +1,13 @@
+export type CharacterAnimationState = "idle" | "walk" | "run" | "jump";
+
+type CharacterAnimationInput = {
+  isGrounded: boolean;
+  isMoving: boolean;
+  isSprinting: boolean;
+};
+
+export function getCharacterAnimationState({ isGrounded, isMoving, isSprinting }: CharacterAnimationInput): CharacterAnimationState {
+  if (!isGrounded) return "jump";
+  if (!isMoving) return "idle";
+  return isSprinting ? "run" : "walk";
+}
diff --git a/src/components/scene/characterSelection.test.mjs b/src/components/scene/characterSelection.test.mjs
index 9766b31..e57136c 100644
--- a/src/components/scene/characterSelection.test.mjs
+++ b/src/components/scene/characterSelection.test.mjs
@@ -1,9 +1,9 @@
 import assert from "node:assert/strict";
 import { CHARACTER_IDS, getNextCharacterId } from "./characterSelection.ts";
 import { SHINCHAN_MODEL_SCALE } from "./characterVisuals.ts";
 
 assert.deepEqual(CHARACTER_IDS, ["cubone", "cat", "shinchan"], "available characters are ordered for cycling");
 assert.equal(getNextCharacterId("cubone"), "cat", "cubone cycles to cat");
 assert.equal(getNextCharacterId("cat"), "shinchan", "cat cycles to shinchan");
 assert.equal(getNextCharacterId("shinchan"), "cubone", "shinchan cycles back to cubone");
-assert.equal(SHINCHAN_MODEL_SCALE, 0.98, "Shinchan uses a slightly smaller visual scale than before");
+assert.equal(SHINCHAN_MODEL_SCALE, 0.0016, "Shinchan uses the authored rig scale");
diff --git a/src/components/scene/characterVisuals.test.mjs b/src/components/scene/characterVisuals.test.mjs
index 9103971..34bcd4f 100644
--- a/src/components/scene/characterVisuals.test.mjs
+++ b/src/components/scene/characterVisuals.test.mjs
@@ -1,8 +1,8 @@
 import assert from "node:assert/strict";
 import { CHARACTER_IDS } from "./characterSelection.ts";
 import { CHARACTER_VISUALS } from "./characterVisuals.ts";
 
 assert.deepEqual(CHARACTER_IDS, ["cubone", "cat", "shinchan"], "test covers all character visuals");
 assert.equal(CHARACTER_VISUALS.cubone.forwardRotationY, Math.PI, "cubone source faces -Z");
 assert.equal(CHARACTER_VISUALS.cat.forwardRotationY, 0, "cat source is opposite cubone and needs no wrapper flip");
-assert.equal(CHARACTER_VISUALS.shinchan.forwardRotationY, -Math.PI / 2, "shinchan source needs opposite quarter-turn correction");
+assert.equal(CHARACTER_VISUALS.shinchan.forwardRotationY, 0, "Shinchan's rig forward axis aligns with movement heading");
diff --git a/src/components/scene/characterVisuals.ts b/src/components/scene/characterVisuals.ts
index c0f5f47..e124b74 100644
--- a/src/components/scene/characterVisuals.ts
+++ b/src/components/scene/characterVisuals.ts
@@ -1,10 +1,10 @@
 import type { CharacterId } from "./characterSelection";
 
-// Shinchan's source mesh is a little larger than the other selectable characters.
-export const SHINCHAN_MODEL_SCALE = 0.98;
+// The authored rig uses a much larger unit scale than the other selectable characters.
+export const SHINCHAN_MODEL_SCALE = 0.0016;
 
 export const CHARACTER_VISUALS: Record<CharacterId, { forwardRotationY: number }> = {
   cubone: { forwardRotationY: Math.PI },
   cat: { forwardRotationY: 0 },
-  shinchan: { forwardRotationY: -Math.PI / 2 },
+  shinchan: { forwardRotationY: 0 },
 };
diff --git a/src/components/scene/models/LowPolyModel.tsx b/src/components/scene/models/LowPolyModel.tsx
index b334122..e13c6ee 100644
--- a/src/components/scene/models/LowPolyModel.tsx
+++ b/src/components/scene/models/LowPolyModel.tsx
@@ -17,21 +17,21 @@ type BoundaryProps = {
   resetKey: string;
   children: ReactNode;
 };
 
 type BoundaryState = {
   hasError: boolean;
 };
 
 const EMPTY_MATERIAL_GROUPS: readonly string[] = [];
 
-class ModelErrorBoundary extends Component<BoundaryProps, BoundaryState> {
+export class ModelErrorBoundary extends Component<BoundaryProps, BoundaryState> {
   state: BoundaryState = { hasError: false };
 
   static getDerivedStateFromError() {
     return { hasError: true };
   }
 
   componentDidUpdate(previousProps: BoundaryProps) {
     if (previousProps.resetKey !== this.props.resetKey && this.state.hasError) {
       this.setState({ hasError: false });
     }
diff --git a/src/components/scene/models/ShinchanModel.tsx b/src/components/scene/models/ShinchanModel.tsx
index ce5cef6..37df9b1 100644
--- a/src/components/scene/models/ShinchanModel.tsx
+++ b/src/components/scene/models/ShinchanModel.tsx
@@ -1,33 +1,68 @@
-import { useGLTF } from "@react-three/drei";
+import { useAnimations, useGLTF } from "@react-three/drei";
+import { useEffect, useMemo } from "react";
+import { type Mesh } from "three";
+import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
 import { CHARACTER_VISUALS, SHINCHAN_MODEL_SCALE } from "../characterVisuals";
-import { LowPolyModel } from "./LowPolyModel";
+import type { CharacterAnimationState } from "../characterAnimation";
+import { ModelErrorBoundary } from "./LowPolyModel";
+import { getShinchanPlaybackConfig } from "./shinchanAnimation";
 
 const SHINCHAN_MODEL = "/models/shinchan.glb";
 
-export function ShinchanModel() {
+export function ShinchanModel({ animationState }: { animationState: CharacterAnimationState }) {
+  return (
+    <ModelErrorBoundary fallback={<ShinchanFallback />} resetKey={SHINCHAN_MODEL}>
+      <LoadedShinchanModel animationState={animationState} />
+    </ModelErrorBoundary>
+  );
+}
+
+function LoadedShinchanModel({ animationState }: { animationState: CharacterAnimationState }) {
+  const { scene, animations } = useGLTF(SHINCHAN_MODEL);
+  const clonedScene = useMemo(() => {
+    const cloned = clone(scene);
+    cloned.traverse((object) => {
+      if ((object as Mesh).isMesh) {
+        object.castShadow = true;
+        object.receiveShadow = true;
+      }
+    });
+    return cloned;
+  }, [scene]);
+  const { actions } = useAnimations(animations, clonedScene);
+
+  useEffect(() => {
+    const action = actions[animationState];
+    if (!action) return;
+    const playback = getShinchanPlaybackConfig(animationState);
+
+    action.reset();
+    action.clampWhenFinished = playback.clampWhenFinished;
+    action.setLoop(playback.loop, playback.repetitions);
+    action.fadeIn(0.2).play();
+
+    return () => {
+      action.fadeOut(0.2);
+    };
+  }, [actions, animationState]);
+
   return (
     <group rotation={[0, CHARACTER_VISUALS.shinchan.forwardRotationY, 0]} scale={SHINCHAN_MODEL_SCALE}>
-      <LowPolyModel
-        url={SHINCHAN_MODEL}
-        fallback={<ShinchanFallback />}
-        pastelTint="#fff6dc"
-        tintStrength={0.03}
-        alignBottomToGround
-      />
+      <primitive object={clonedScene} />
     </group>
   );
 }
 
 function ShinchanFallback() {
   return (
-    <group>
+    <group rotation={[0, CHARACTER_VISUALS.shinchan.forwardRotationY, 0]}>
       <mesh position={[0, 0.58, 0]}>
         <capsuleGeometry args={[0.28, 0.5, 4, 8]} />
         <meshStandardMaterial color="#e0443d" roughness={0.9} flatShading />
       </mesh>
       <mesh position={[0, 1.16, 0]}>
         <sphereGeometry args={[0.34, 12, 8]} />
         <meshStandardMaterial color="#f6c58f" roughness={0.9} flatShading />
       </mesh>
       <mesh position={[-0.12, 1.22, 0.3]}>
         <sphereGeometry args={[0.045, 8, 6]} />
diff --git a/src/components/scene/models/shinchanAnimation.test.mjs b/src/components/scene/models/shinchanAnimation.test.mjs
new file mode 100644
index 0000000..8a838c8
--- /dev/null
+++ b/src/components/scene/models/shinchanAnimation.test.mjs
@@ -0,0 +1,17 @@
+import assert from "node:assert/strict";
+import { LoopOnce, LoopRepeat } from "three";
+import { getShinchanPlaybackConfig } from "./shinchanAnimation.ts";
+
+assert.deepEqual(
+  getShinchanPlaybackConfig("jump"),
+  { loop: LoopOnce, repetitions: 1, clampWhenFinished: true },
+  "jump plays once and holds its final pose",
+);
+
+for (const state of ["idle", "walk", "run"]) {
+  assert.deepEqual(
+    getShinchanPlaybackConfig(state),
+    { loop: LoopRepeat, repetitions: Infinity, clampWhenFinished: false },
+    `${state} repeats without clamping`,
+  );
+}
diff --git a/src/components/scene/models/shinchanAnimation.ts b/src/components/scene/models/shinchanAnimation.ts
new file mode 100644
index 0000000..5c8f0d4
--- /dev/null
+++ b/src/components/scene/models/shinchanAnimation.ts
@@ -0,0 +1,8 @@
+import { LoopOnce, LoopRepeat } from "three";
+import type { CharacterAnimationState } from "../characterAnimation";
+
+export function getShinchanPlaybackConfig(animationState: CharacterAnimationState) {
+  return animationState === "jump"
+    ? { loop: LoopOnce, repetitions: 1, clampWhenFinished: true }
+    : { loop: LoopRepeat, repetitions: Infinity, clampWhenFinished: false };
+}
diff --git a/src/components/scene/models/shinchanRendererContracts.test.mjs b/src/components/scene/models/shinchanRendererContracts.test.mjs
new file mode 100644
index 0000000..992ac6d
--- /dev/null
+++ b/src/components/scene/models/shinchanRendererContracts.test.mjs
@@ -0,0 +1,27 @@
+import assert from "node:assert/strict";
+import { readFileSync } from "node:fs";
+
+const shinchanSource = readFileSync(new URL("./ShinchanModel.tsx", import.meta.url), "utf8");
+const playerSource = readFileSync(new URL("../Player.tsx", import.meta.url), "utf8");
+const loadedModelSource = shinchanSource.slice(
+  shinchanSource.indexOf("function LoadedShinchanModel"),
+  shinchanSource.indexOf("function ShinchanFallback"),
+);
+const fallbackSource = shinchanSource.slice(
+  shinchanSource.indexOf("function ShinchanFallback"),
+  shinchanSource.indexOf("useGLTF.preload"),
+);
+
+assert.match(shinchanSource, /ModelErrorBoundary/, "Shinchan model load failures are caught by an error boundary");
+assert.match(shinchanSource, /fallback=\{<ShinchanFallback\s*\/>\}/, "the boundary renders Shinchan fallback geometry");
+assert.match(shinchanSource, /resetKey=\{SHINCHAN_MODEL\}/, "the boundary resets when the model URL changes");
+assert.match(shinchanSource, /function LoadedShinchanModel/, "the suspending GLTF loader remains inside the boundary");
+assert.match(loadedModelSource, /scale=\{SHINCHAN_MODEL_SCALE\}/, "only the loaded rig uses the GLB authoring scale");
+assert.doesNotMatch(fallbackSource, /SHINCHAN_MODEL_SCALE/, "fallback geometry remains visible at its authored unit scale");
+
+assert.match(playerSource, /lastAnimationStateRef/, "Player tracks the last dispatched animation state");
+assert.doesNotMatch(
+  playerSource,
+  /setAnimationState\(\(current\)/,
+  "Player does not invoke the React setter on every frame",
+);
```
