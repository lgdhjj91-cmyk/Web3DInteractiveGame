# Admin Safe Positioning Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add explicit movement locking, isolated Admin drag gestures, and precise keyboard asset positioning.

**Architecture:** Keep manual movement-lock and active-object-drag state in `adminLayoutStore`. Add a pure keyboard-nudge module shared by authored and placed transforms. Scene pointer handlers gate movement with the manual lock, while the camera reads active-object-drag state and player input reads Admin drag mode.

**Tech Stack:** React 19, TypeScript 5.8, Zustand 5, React Three Fiber, Node assert tests.

## Global Constraints

- Movement is locked by default and changes only through the manual lock/unlock control.
- Build mode direct dragging remains unchanged.
- Admin player movement is disabled while Admin drag mode is active; camera orbit remains available except during an active object drag.
- Keyboard steps are `0.1`, `1.0` with Shift, and `0.01` with Alt.
- Existing uncommitted Admin and default-layout changes must be preserved.

---

### Task 1: Movement Lock State and Keyboard Mapping

**Files:**
- Create: `src/editor/adminPositionNudge.ts`
- Create: `src/editor/adminPositionNudge.test.mjs`
- Modify: `src/store/adminLayoutStore.ts`
- Modify: `src/store/adminLayoutStore.test.mjs`

**Interfaces:**
- Produces: `getAdminNudge(event): Vec3 | null`, `nudgePosition(position, delta): Vec3`, and store fields for manual movement unlock plus active-object dragging.

- [ ] **Step 1: Write failing tests** for X/Z/Y key mappings, modifier steps, unsupported keys, three-decimal rounding, default lock state, persistent unlock, and active-object drag state.
- [ ] **Step 2: Run focused tests** using `node --experimental-strip-types src/editor/adminPositionNudge.test.mjs` and `node --experimental-strip-types src/store/adminLayoutStore.test.mjs`; expect missing exports/assertion failures.
- [ ] **Step 3: Implement the pure nudge helpers and transient store lock state.**
- [ ] **Step 4: Re-run both focused tests**; expect exit code 0.

### Task 2: Safe Pointer and Background Input Behavior

**Files:**
- Modify: `src/world/SceneItem.tsx`
- Modify: `src/components/scene/PlazaWorld.tsx`
- Modify: `src/components/scene/FollowCamera.tsx`
- Modify: `src/components/scene/Player.tsx`
- Create: `src/game/adminInputContracts.test.mjs`

**Interfaces:**
- Consumes: `isMovementUnlocked` and `setMovementUnlocked` from Task 1.
- Produces: locked selection without object movement, unlocked object drag, camera suppression only during object drag, and player Admin-mode guards.

- [ ] **Step 1: Write failing source contracts** proving locked-pointer guards run before drag activation, camera checks active-object drag, and player checks Admin drag mode.
- [ ] **Step 2: Run the focused contract test** with `node --experimental-strip-types src/game/adminInputContracts.test.mjs`; expect missing contracts.
- [ ] **Step 3: Implement scene selection/drag guards and background-input blocking.**
- [ ] **Step 4: Re-run the focused contract test**; expect exit code 0.

### Task 3: Admin Lock UI and Keyboard Controller

**Files:**
- Modify: `src/components/ui/AdminLayoutPanel.tsx`
- Modify: `src/components/ui/adminLayoutAssets.test.mjs`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: Task 1 lock/nudge APIs and existing authored/placed transform updates.
- Produces: persistent manual lock/unlock controls, shortcut hint, and keyboard listener.

- [ ] **Step 1: Add failing UI contracts** for lock labels, keyboard listener, editable-target guard, movement-unlocked guard, and manual-lock persistence.
- [ ] **Step 2: Run the UI contract test** with `node --experimental-strip-types src/components/ui/adminLayoutAssets.test.mjs`; expect missing assertions.
- [ ] **Step 3: Implement the panel controls and keyboard positioning listener.**
- [ ] **Step 4: Add compact lock-state and shortcut styles.**
- [ ] **Step 5: Re-run the UI contract test**; expect exit code 0.

### Task 4: Verification

**Files:**
- Verify all modified files.

**Interfaces:**
- Consumes: completed Tasks 1-3.
- Produces: regression, build, and rendered-interaction evidence.

- [ ] **Step 1: Run all Node tests** with the repository-wide PowerShell loop; expect every file to pass.
- [ ] **Step 2: Run `npm run build`**; expect TypeScript and Vite exit code 0.
- [ ] **Step 3: Browser-test persistent unlock, manual relock, keyboard nudging, camera orbit in Drag mode, and camera isolation during object drag.**
- [ ] **Step 4: Run `git diff --check` and audit `git status --short`**; expect no temporary QA files and preserved pre-existing work.
