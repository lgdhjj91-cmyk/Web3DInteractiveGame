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

