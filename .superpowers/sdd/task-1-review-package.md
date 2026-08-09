# Commit list
```
f7a9edc test: define character animation states
```

# Diff stat
```
 src/components/scene/characterAnimation.test.mjs |  8 ++++++++
 src/components/scene/characterAnimation.ts       | 13 +++++++++++++
 2 files changed, 21 insertions(+)
```

# Full diff
```diff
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
```
