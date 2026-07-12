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

