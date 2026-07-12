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

