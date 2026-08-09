# Commit list
```
be4874c fix: correct Shinchan character scale
```

# Diff stat
```
 src/components/scene/characterSelection.test.mjs | 2 +-
 src/components/scene/characterVisuals.ts         | 2 +-
 2 files changed, 2 insertions(+), 2 deletions(-)
```

# Full diff
```diff
diff --git a/src/components/scene/characterSelection.test.mjs b/src/components/scene/characterSelection.test.mjs
index 4ba5d52..e57136c 100644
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
-assert.equal(SHINCHAN_MODEL_SCALE, 0.0058, "Shinchan uses the authored rig scale");
+assert.equal(SHINCHAN_MODEL_SCALE, 0.0016, "Shinchan uses the authored rig scale");
diff --git a/src/components/scene/characterVisuals.ts b/src/components/scene/characterVisuals.ts
index 0461e04..84eca71 100644
--- a/src/components/scene/characterVisuals.ts
+++ b/src/components/scene/characterVisuals.ts
@@ -1,10 +1,10 @@
 import type { CharacterId } from "./characterSelection";
 
 // The authored rig uses a much larger unit scale than the other selectable characters.
-export const SHINCHAN_MODEL_SCALE = 0.0058;
+export const SHINCHAN_MODEL_SCALE = 0.0016;
 
 export const CHARACTER_VISUALS: Record<CharacterId, { forwardRotationY: number }> = {
   cubone: { forwardRotationY: Math.PI },
   cat: { forwardRotationY: 0 },
   shinchan: { forwardRotationY: Math.PI },
 };
```
