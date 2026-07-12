# Commit list
```
904c4a7 fix: align Shinchan facing with movement
```

# Diff stat
```
 src/components/scene/characterVisuals.test.mjs | 2 +-
 src/components/scene/characterVisuals.ts       | 2 +-
 2 files changed, 2 insertions(+), 2 deletions(-)
```

# Full diff
```diff
diff --git a/src/components/scene/characterVisuals.test.mjs b/src/components/scene/characterVisuals.test.mjs
index ce651ba..34bcd4f 100644
--- a/src/components/scene/characterVisuals.test.mjs
+++ b/src/components/scene/characterVisuals.test.mjs
@@ -1,8 +1,8 @@
 import assert from "node:assert/strict";
 import { CHARACTER_IDS } from "./characterSelection.ts";
 import { CHARACTER_VISUALS } from "./characterVisuals.ts";
 
 assert.deepEqual(CHARACTER_IDS, ["cubone", "cat", "shinchan"], "test covers all character visuals");
 assert.equal(CHARACTER_VISUALS.cubone.forwardRotationY, Math.PI, "cubone source faces -Z");
 assert.equal(CHARACTER_VISUALS.cat.forwardRotationY, 0, "cat source is opposite cubone and needs no wrapper flip");
-assert.equal(CHARACTER_VISUALS.shinchan.forwardRotationY, Math.PI, "shinchan source faces -Z");
+assert.equal(CHARACTER_VISUALS.shinchan.forwardRotationY, 0, "Shinchan's rig forward axis aligns with movement heading");
diff --git a/src/components/scene/characterVisuals.ts b/src/components/scene/characterVisuals.ts
index 84eca71..e124b74 100644
--- a/src/components/scene/characterVisuals.ts
+++ b/src/components/scene/characterVisuals.ts
@@ -1,10 +1,10 @@
 import type { CharacterId } from "./characterSelection";
 
 // The authored rig uses a much larger unit scale than the other selectable characters.
 export const SHINCHAN_MODEL_SCALE = 0.0016;
 
 export const CHARACTER_VISUALS: Record<CharacterId, { forwardRotationY: number }> = {
   cubone: { forwardRotationY: Math.PI },
   cat: { forwardRotationY: 0 },
-  shinchan: { forwardRotationY: Math.PI },
+  shinchan: { forwardRotationY: 0 },
 };
```
