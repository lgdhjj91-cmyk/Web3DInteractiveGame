# Commit list
```
47a1dff test: update Shinchan visual expectations
6906e43 feat: animate Shinchan movement
```

# Diff stat
```
 src/components/scene/Player.tsx                  |  3 +-
 src/components/scene/characterSelection.test.mjs |  2 +-
 src/components/scene/characterVisuals.test.mjs   |  2 +-
 src/components/scene/characterVisuals.ts         |  6 +-
 src/components/scene/models/ShinchanModel.tsx    | 70 +++++++++++-------------
 5 files changed, 39 insertions(+), 44 deletions(-)
```

# Full diff
```diff
diff --git a/src/components/scene/Player.tsx b/src/components/scene/Player.tsx
index f0653ce..6b945e0 100644
--- a/src/components/scene/Player.tsx
+++ b/src/components/scene/Player.tsx
@@ -178,23 +178,22 @@ export const Player = forwardRef<Group>(function Player(_, ref) {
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
diff --git a/src/components/scene/characterSelection.test.mjs b/src/components/scene/characterSelection.test.mjs
index 9766b31..4ba5d52 100644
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
+assert.equal(SHINCHAN_MODEL_SCALE, 0.0058, "Shinchan uses the authored rig scale");
diff --git a/src/components/scene/characterVisuals.test.mjs b/src/components/scene/characterVisuals.test.mjs
index 9103971..ce651ba 100644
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
+assert.equal(CHARACTER_VISUALS.shinchan.forwardRotationY, Math.PI, "shinchan source faces -Z");
diff --git a/src/components/scene/characterVisuals.ts b/src/components/scene/characterVisuals.ts
index c0f5f47..0461e04 100644
--- a/src/components/scene/characterVisuals.ts
+++ b/src/components/scene/characterVisuals.ts
@@ -1,10 +1,10 @@
 import type { CharacterId } from "./characterSelection";
 
-// Shinchan's source mesh is a little larger than the other selectable characters.
-export const SHINCHAN_MODEL_SCALE = 0.98;
+// The authored rig uses a much larger unit scale than the other selectable characters.
+export const SHINCHAN_MODEL_SCALE = 0.0058;
 
 export const CHARACTER_VISUALS: Record<CharacterId, { forwardRotationY: number }> = {
   cubone: { forwardRotationY: Math.PI },
   cat: { forwardRotationY: 0 },
-  shinchan: { forwardRotationY: -Math.PI / 2 },
+  shinchan: { forwardRotationY: Math.PI },
 };
diff --git a/src/components/scene/models/ShinchanModel.tsx b/src/components/scene/models/ShinchanModel.tsx
index 21aa630..3fc548c 100644
--- a/src/components/scene/models/ShinchanModel.tsx
+++ b/src/components/scene/models/ShinchanModel.tsx
@@ -1,49 +1,45 @@
-import { useGLTF } from "@react-three/drei";
+import { useAnimations, useGLTF } from "@react-three/drei";
+import { useEffect, useMemo } from "react";
+import { LoopOnce, LoopRepeat, type Mesh } from "three";
+import { clone } from "three/examples/jsm/utils/SkeletonUtils.js";
 import { CHARACTER_VISUALS, SHINCHAN_MODEL_SCALE } from "../characterVisuals";
 import type { CharacterAnimationState } from "../characterAnimation";
-import { LowPolyModel } from "./LowPolyModel";
 
 const SHINCHAN_MODEL = "/models/shinchan.glb";
 
-export function ShinchanModel({ animationState: _animationState }: { animationState: CharacterAnimationState }) {
-  return (
-    <group rotation={[0, CHARACTER_VISUALS.shinchan.forwardRotationY, 0]} scale={SHINCHAN_MODEL_SCALE}>
-      <LowPolyModel
-        url={SHINCHAN_MODEL}
-        fallback={<ShinchanFallback />}
-        pastelTint="#fff6dc"
-        tintStrength={0.03}
-        alignBottomToGround
-      />
-    </group>
-  );
-}
+export function ShinchanModel({ animationState }: { animationState: CharacterAnimationState }) {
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
+
+    action.reset();
+    action.clampWhenFinished = animationState === "jump";
+    action.setLoop(animationState === "jump" ? LoopOnce : LoopRepeat, animationState === "jump" ? 1 : Infinity);
+    action.fadeIn(0.2).play();
+
+    return () => {
+      action.fadeOut(0.2);
+    };
+  }, [actions, animationState]);
 
-function ShinchanFallback() {
   return (
-    <group>
-      <mesh position={[0, 0.58, 0]}>
-        <capsuleGeometry args={[0.28, 0.5, 4, 8]} />
-        <meshStandardMaterial color="#e0443d" roughness={0.9} flatShading />
-      </mesh>
-      <mesh position={[0, 1.16, 0]}>
-        <sphereGeometry args={[0.34, 12, 8]} />
-        <meshStandardMaterial color="#f6c58f" roughness={0.9} flatShading />
-      </mesh>
-      <mesh position={[-0.12, 1.22, 0.3]}>
-        <sphereGeometry args={[0.045, 8, 6]} />
-        <meshStandardMaterial color="#2f2524" roughness={0.8} flatShading />
-      </mesh>
-      <mesh position={[0.12, 1.22, 0.3]}>
-        <sphereGeometry args={[0.045, 8, 6]} />
-        <meshStandardMaterial color="#2f2524" roughness={0.8} flatShading />
-      </mesh>
-      <mesh position={[0, 0.18, 0]}>
-        <boxGeometry args={[0.48, 0.24, 0.34]} />
-        <meshStandardMaterial color="#ffe66f" roughness={0.85} flatShading />
-      </mesh>
+    <group rotation={[0, CHARACTER_VISUALS.shinchan.forwardRotationY, 0]} scale={SHINCHAN_MODEL_SCALE}>
+      <primitive object={clonedScene} />
     </group>
   );
 }
 
 useGLTF.preload(SHINCHAN_MODEL);
```
