# Commit list
```
3156e69 fix: type shinchan animation state prop
764981c feat: expose player animation state
```

# Diff stat
```
 src/components/scene/Player.tsx               | 27 ++++++++++++++++++++++-----
 src/components/scene/models/ShinchanModel.tsx |  3 ++-
 2 files changed, 24 insertions(+), 6 deletions(-)
```

# Full diff
```diff
diff --git a/src/components/scene/Player.tsx b/src/components/scene/Player.tsx
index 2ee7e89..f0653ce 100644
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
@@ -37,20 +38,21 @@ export const Player = forwardRef<Group>(function Player(_, ref) {
   const lastJumpRequestId = useRef(useGameStore.getState().jumpRequestId);
   const lastSceneChangeId = useRef(useGameStore.getState().sceneChangeId);
   const activeCharacterId = useGameStore((state) => state.activeCharacterId);
   const activeScene = useGameStore((state) => state.activeScene);
   const sceneChangeId = useGameStore((state) => state.sceneChangeId);
   const sceneSpawnPosition = useGameStore((state) => state.sceneSpawnPosition);
   const setPlayerPosition = useGameStore((state) => state.setPlayerPosition);
   const setNearHotspotId = useGameStore((state) => state.setNearHotspotId);
   const touchInput = useGameStore((state) => state.touchInput);
   const jumpRequestId = useGameStore((state) => state.jumpRequestId);
+  const [animationState, setAnimationState] = useState<CharacterAnimationState>("idle");
 
   useEffect(() => {
     const handleKeyDown = (event: KeyboardEvent) => {
       if (useEditorStore.getState().mode === "build" || isPlayerInputBlocked(useGameStore.getState().activeModalId)) {
         pressedKeys.current.clear();
         jumpQueuedRef.current = false;
         return;
       }
 
       pressedKeys.current.add(event.code);
@@ -109,67 +111,76 @@ export const Player = forwardRef<Group>(function Player(_, ref) {
 
     if (lastSceneChangeId.current !== sceneChangeId) {
       lastSceneChangeId.current = sceneChangeId;
       group.position.set(sceneSpawnPosition[0], sceneSpawnPosition[1], sceneSpawnPosition[2]);
       movementStateRef.current = createMovementState();
       pressedKeys.current.clear();
       jumpQueuedRef.current = false;
       lastNearHotspot.current = null;
       activeVisitAreas.current.clear();
       setNearHotspotId(null);
+      setAnimationState("idle");
     }
 
     if (useEditorStore.getState().mode === "build" || isPlayerInputBlocked(useGameStore.getState().activeModalId)) {
       pressedKeys.current.clear();
       jumpQueuedRef.current = false;
+      setAnimationState("idle");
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
+    setAnimationState((current) => current === nextAnimationState ? current : nextAnimationState);
     window.__THREE_GAME_DIAGNOSTICS__ = {
       activeCharacterId,
       activeScene,
       playerPosition: [group.position.x, group.position.y, group.position.z],
       isGrounded: movement.isGrounded,
       isMoving: movement.isMoving,
     };
 
     const visual = visualRef.current;
     if (visual) {
@@ -197,21 +208,21 @@ export const Player = forwardRef<Group>(function Player(_, ref) {
 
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
 
@@ -231,23 +242,29 @@ function recordLocationVisits(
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
diff --git a/src/components/scene/models/ShinchanModel.tsx b/src/components/scene/models/ShinchanModel.tsx
index ce5cef6..21aa630 100644
--- a/src/components/scene/models/ShinchanModel.tsx
+++ b/src/components/scene/models/ShinchanModel.tsx
@@ -1,17 +1,18 @@
 import { useGLTF } from "@react-three/drei";
 import { CHARACTER_VISUALS, SHINCHAN_MODEL_SCALE } from "../characterVisuals";
+import type { CharacterAnimationState } from "../characterAnimation";
 import { LowPolyModel } from "./LowPolyModel";
 
 const SHINCHAN_MODEL = "/models/shinchan.glb";
 
-export function ShinchanModel() {
+export function ShinchanModel({ animationState: _animationState }: { animationState: CharacterAnimationState }) {
   return (
     <group rotation={[0, CHARACTER_VISUALS.shinchan.forwardRotationY, 0]} scale={SHINCHAN_MODEL_SCALE}>
       <LowPolyModel
         url={SHINCHAN_MODEL}
         fallback={<ShinchanFallback />}
         pastelTint="#fff6dc"
         tintStrength={0.03}
         alignBottomToGround
       />
     </group>
```
