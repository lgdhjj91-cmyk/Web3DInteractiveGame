# Shinchan Character Animation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Play Shinchan's embedded idle, walk, run, and jump animations from the existing player movement state without changing shared movement or camera behavior.

**Architecture:** Add a pure selector that maps grounded/moving/sprinting state to a clip name, then pass that state from `Player` to `ShinchanModel`. `ShinchanModel` owns GLB animation playback and cross-fading; the existing player group continues to own position and facing.

**Tech Stack:** React 19, TypeScript 5.8, React Three Fiber 9, Drei 10 (`useGLTF`, `useAnimations`), Three.js 0.179, Node assertion tests.

## Global Constraints

- Keep the existing movement controller, follow camera, character switching, touch controls, scene bounds, interactions, and quests unchanged.
- Use only the four embedded clips named `idle`, `walk`, `run`, and `jump`.
- Do not add dependencies or runtime asset downloads.
- Keep Cubone and cat behavior unchanged.
- Missing animation actions must not crash the scene.

---

### Task 1: Movement-to-animation state selector

**Files:**
- Create: `src/components/scene/characterAnimation.ts`
- Create: `src/components/scene/characterAnimation.test.mjs`

**Interfaces:**
- Consumes: `{ isGrounded: boolean; isMoving: boolean; isSprinting: boolean }`
- Produces: `CharacterAnimationState` and `getCharacterAnimationState(input): CharacterAnimationState`

- [ ] **Step 1: Write the failing selector test**

```js
import assert from "node:assert/strict";
import { getCharacterAnimationState } from "./characterAnimation.ts";

assert.equal(getCharacterAnimationState({ isGrounded: true, isMoving: false, isSprinting: false }), "idle");
assert.equal(getCharacterAnimationState({ isGrounded: true, isMoving: true, isSprinting: false }), "walk");
assert.equal(getCharacterAnimationState({ isGrounded: true, isMoving: true, isSprinting: true }), "run");
assert.equal(getCharacterAnimationState({ isGrounded: false, isMoving: false, isSprinting: false }), "jump");
assert.equal(getCharacterAnimationState({ isGrounded: false, isMoving: true, isSprinting: true }), "jump");
```

- [ ] **Step 2: Run the test and verify RED**

Run: `node --experimental-strip-types src/components/scene/characterAnimation.test.mjs`

Expected: FAIL with `ERR_MODULE_NOT_FOUND` for `characterAnimation.ts`.

- [ ] **Step 3: Implement the selector**

```ts
export type CharacterAnimationState = "idle" | "walk" | "run" | "jump";

type CharacterAnimationInput = {
  isGrounded: boolean;
  isMoving: boolean;
  isSprinting: boolean;
};

export function getCharacterAnimationState({ isGrounded, isMoving, isSprinting }: CharacterAnimationInput): CharacterAnimationState {
  if (!isGrounded) return "jump";
  if (!isMoving) return "idle";
  return isSprinting ? "run" : "walk";
}
```

- [ ] **Step 4: Run the test and verify GREEN**

Run: `node --experimental-strip-types src/components/scene/characterAnimation.test.mjs`

Expected: exit code 0 with no assertion failures.

- [ ] **Step 5: Commit the selector**

Run: `git add src/components/scene/characterAnimation.ts src/components/scene/characterAnimation.test.mjs && git commit -m "test: define character animation states"`

### Task 2: Feed animation state into the active Shinchan model

**Files:**
- Modify: `src/components/scene/Player.tsx`

**Interfaces:**
- Consumes: `movement.isGrounded`, `movement.isMoving`, and current Shift key state
- Produces: `animationState: CharacterAnimationState` prop for `ShinchanModel`

- [ ] **Step 1: Add animation state storage and derivation**

Import `useState`, `CharacterAnimationState`, and `getCharacterAnimationState`. Initialize state to `"idle"`. After each movement update, derive the next value using the same sprint key calculation used by movement and call the state setter only when the value changes.

```tsx
const [animationState, setAnimationState] = useState<CharacterAnimationState>("idle");
const isSprinting = keys.has("ShiftLeft") || keys.has("ShiftRight");
const nextAnimationState = getCharacterAnimationState({
  isGrounded: movement.isGrounded,
  isMoving: movement.isMoving,
  isSprinting,
});
setAnimationState((current) => current === nextAnimationState ? current : nextAnimationState);
```

Reset the animation state to `"idle"` on scene change and when input is blocked.

- [ ] **Step 2: Pass the state only through the Shinchan branch**

```tsx
<ActiveCharacterModel characterId={activeCharacterId} animationState={animationState} />
```

Update `ActiveCharacterModel` to accept the typed prop and render `<ShinchanModel animationState={animationState} />`; leave the cat and Cubone branches unchanged.

- [ ] **Step 3: Run existing movement and character tests**

Run: `node --experimental-strip-types src/components/scene/playerMovement.test.mjs; node --experimental-strip-types src/components/scene/characterSelection.test.mjs; node --experimental-strip-types src/components/scene/characterAnimation.test.mjs`

Expected: all commands exit 0.

- [ ] **Step 4: Commit the player data flow**

Run: `git add src/components/scene/Player.tsx && git commit -m "feat: expose player animation state"`

### Task 3: Play and cross-fade the embedded GLB clips

**Files:**
- Modify: `src/components/scene/models/ShinchanModel.tsx`
- Modify: `src/components/scene/characterVisuals.ts`

**Interfaces:**
- Consumes: `animationState: CharacterAnimationState`
- Produces: rendered rigged model with the matching embedded clip playing

- [ ] **Step 1: Replace the generic static loader with a cloned animated scene**

Load the verified GLB with `useGLTF`, clone it with `SkeletonUtils.clone` inside `useMemo`, and bind its animations with `useAnimations(animations, clonedScene)`. Render the clone as `<primitive object={clonedScene} />` inside the existing model-specific rotation/scale group. Traverse the clone once to enable mesh shadows.

- [ ] **Step 2: Add safe animation cross-fading**

On `animationState` changes, look up `actions[animationState]`. If present, reset it, fade it in over `0.2` seconds, and play it; cleanup fades it out over `0.2` seconds. Configure `jump` with `LoopOnce` and `clampWhenFinished = true`; configure the other three clips with `LoopRepeat`.

```tsx
useEffect(() => {
  const action = actions[animationState];
  if (!action) return;
  action.reset();
  action.clampWhenFinished = animationState === "jump";
  action.setLoop(animationState === "jump" ? LoopOnce : LoopRepeat, animationState === "jump" ? 1 : Infinity);
  action.fadeIn(0.2).play();
  return () => { action.fadeOut(0.2); };
}, [actions, animationState]);
```

- [ ] **Step 3: Set the animated model's authored transform**

Set `SHINCHAN_MODEL_SCALE` to `0.0058` so the existing `0.86` parent scale produces approximately the example controller's `0.005` world scale. Set Shinchan's `forwardRotationY` to `Math.PI`, matching the example model configuration. Do not change the outer `Player` group, `playerMovement.ts`, or `FollowCamera.tsx`.

- [ ] **Step 4: Remove conflicting Shinchan whole-model tilt**

In `Player.tsx`, remove the Shinchan-specific `targetWave` rotation so the skeleton animation controls its gait. Retain the existing shared bob for the other selectable characters; suppress it for Shinchan if visual inspection shows double-bobbing.

- [ ] **Step 5: Run type/build verification**

Run: `npm run build`

Expected: TypeScript and Vite complete with exit code 0.

- [ ] **Step 6: Commit the animated renderer**

Run: `git add public/models/shinchan.glb src/components/scene/models/ShinchanModel.tsx src/components/scene/characterVisuals.ts src/components/scene/Player.tsx && git commit -m "feat: animate Shinchan movement"`

### Task 4: Attribution and full regression verification

**Files:**
- Modify: `ASSET_CREDITS.md`

**Interfaces:**
- Consumes: source URL from the referenced controller example
- Produces: explicit local-file and original-model attribution

- [ ] **Step 1: Update the model credit**

Identify `public/models/shinchan.glb` as the animated Shinchan model used by the controller example and link `https://sketchfab.com/3d-models/shinchan-104d8e53f1034201bac4a8f0aa999ab8`. Preserve any license wording already recorded in the credits; do not infer a new license from the controller repository's MIT license.

- [ ] **Step 2: Run every repository assertion test**

Run:

```powershell
$tests = rg --files src -g '*.test.mjs'
foreach ($test in $tests) { node --experimental-strip-types $test; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE } }
```

Expected: exit code 0 with no assertion failures.

- [ ] **Step 3: Run the production build again**

Run: `npm run build`

Expected: exit code 0 and generated `dist` output.

- [ ] **Step 4: Verify the rendered behavior**

Run the Vite app and inspect it at desktop and mobile viewport sizes. Confirm Shinchan plays idle while stationary, walk during normal movement, run while Shift-moving, and jump while airborne. Switch to Cubone and cat and confirm their rendering/movement is unchanged. Confirm the follow camera behaves exactly as before and the console contains no model or animation errors.

- [ ] **Step 5: Commit attribution**

Run: `git add ASSET_CREDITS.md && git commit -m "docs: credit animated Shinchan model"`
