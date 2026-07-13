# Shinchan Default, Greeting, and Sit Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make Shinchan the default character, greet on fresh load with a lightweight wave and temporary bubble, explain run controls, and support keyboard/mobile sitting without new assets.

**Architecture:** Keep persistent character/action decisions in `Player` and pure transition helpers. Pass stable greeting/sitting booleans to `ShinchanModel`, which layers allocation-free procedural bone offsets over the existing mixer in `useFrame`; UI components render the speech bubble and control hints.

**Tech Stack:** React 19, TypeScript 5.8, React Three Fiber 9, Drei 10, Three.js 0.179, Zustand 5, Node assertion tests.

## Global Constraints

- Add no animation/model assets, dependencies, or runtime downloads.
- Preserve embedded `idle`, `walk`, `run`, and `jump` playback.
- Preserve movement, camera, bounds, touch movement, interactions, quests, Cubone, and Cat behavior.
- Avoid per-frame React state updates and per-frame object allocation.
- Missing procedural bones must be safe.

---

### Task 1: Pure Shinchan action transitions and default character

**Files:**
- Create: `src/components/scene/shinchanActions.ts`
- Create: `src/components/scene/shinchanActions.test.mjs`
- Modify: `src/store/gameStore.ts`
- Modify: `src/components/scene/characterSelection.test.mjs`

- [ ] Write failing assertions for default `shinchan`, 2.5-second greeting eligibility, greeting cancellation, Shinchan-only sitting toggle, and sitting exit on movement/jump/scene/character interruption.
- [ ] Run focused tests and verify RED for missing helpers and old Cubone default.
- [ ] Implement typed pure transition helpers and change the store default to `shinchan`.
- [ ] Run focused tests and verify GREEN.

### Task 2: Player action wiring and controls UI

**Files:**
- Modify: `src/components/scene/Player.tsx`
- Modify: `src/store/gameStore.ts`
- Modify: `src/components/ui/TouchControls.tsx`
- Create: `src/components/ui/PlayerControlHint.tsx`
- Modify: `src/App.tsx`
- Modify: `src/styles.css`

- [ ] Extend the store with a monotonic sit-request id and `requestSit`, matching the existing jump-request pattern.
- [ ] In `Player`, start one greeting timer per page mount, cancel it for all specified interruptions, handle `X` and touch sit requests, block movement/jump while seated, and exit sitting before normal input resumes.
- [ ] Pass `isGreeting` and `isSitting` only to `ShinchanModel`; reset both on character/scene/build/modal transitions.
- [ ] Add the desktop hint `WASD Move · Shift Run · Space Jump · X Sit` and a mobile Sit button beside Jump, with responsive non-overlapping styles.
- [ ] Run store/action/movement tests and the TypeScript production build.

### Task 3: Procedural wave, sitting pose, and speech bubble

**Files:**
- Create: `src/components/scene/models/shinchanProceduralPose.ts`
- Create: `src/components/scene/models/shinchanProceduralPose.test.mjs`
- Modify: `src/components/scene/models/ShinchanModel.tsx`

- [ ] Write failing tests for safe bone lookup, known duplicate-suffixed Mixamo bone resolution, wave/sit pose calculation, and neutral reset values.
- [ ] Implement reusable preallocated pose state: resolve bones once, store base quaternions/positions, calculate time-based wave offsets and stable sit offsets without allocating during steady-state updates.
- [ ] Apply poses after mixer updates, restoring affected transforms when greeting/sitting ends or on unmount. Missing bones return safely.
- [ ] Add a Drei `Html` bubble above the rig while greeting; CSS fades it without React animation frames and pointer events remain disabled.
- [ ] Run focused pose/renderer tests, complete assertion suite, and production build.

### Task 4: Rendered acceptance and fixes

**Files:**
- Modify only files needed for defects proven by QA.

- [ ] Run visible Playwright QA at desktop and mobile using the existing workflow.
- [ ] Confirm refresh starts on Shinchan, wave visibly moves the right arm, `Hi!` bubble disappears after about 2.5 seconds, and movement cancels it.
- [ ] Confirm the keyboard hint and mobile Sit button render without HUD overlap.
- [ ] Confirm `X`/Sit toggles sitting and all specified inputs exit the pose cleanly.
- [ ] Reconfirm idle, W/S/A/D facing, run, jump/landing, scale, camera follow, character switching, Cubone/Cat behavior, and zero runtime errors.
- [ ] Fix and repeat until every acceptance item passes, then run the complete test suite and production build on final HEAD.
