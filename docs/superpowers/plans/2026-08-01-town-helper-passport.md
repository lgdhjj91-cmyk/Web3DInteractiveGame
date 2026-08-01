# Town Helper Passport Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add conversations, forgiving daily service challenges, persistent achievements, connected animal errands, and quest rewards to every shopping-street building and the train station.

**Architecture:** Data definitions describe every service and errand while one versioned Zustand store owns persistent progress and pure state transitions. Existing hotspots and modal routing expose the features in the 3D town; the existing coin and daily-quest systems remain the shared economy.

**Tech Stack:** React 19, React Three Fiber 9, Zustand 5, TypeScript 5.8, Node strip-types assertion tests, Vite.

## Global Constraints

- Preserve existing localStorage saves and all current interactions.
- Every requested building must have a stable world hotspot, named character, conversation choice, and playable challenge.
- Wrong challenge answers are retryable and never remove currency or progress.
- A service grants at most one coin, one stamp, and one quest event per local day.
- Animal errands require accepting first, completing the linked service afterward, and returning to claim.
- Extend the established Pastel Plaza visual system; do not introduce a new theme or new 3D assets.
- Do not overwrite unrelated worktree changes.

---

### Task 1: Service and Errand Data Contracts

**Files:**
- Create: `src/data/townServices.ts`
- Create: `src/data/townServices.test.mjs`
- Create: `src/data/animalErrands.ts`
- Modify: `src/data/townLayout.ts`
- Modify: `src/data/hotspots.ts`
- Modify: `src/types.ts`

**Interfaces:**
- Produces: `TownServiceId`, `TownServiceDefinition`, `townServices`, `townServicesById`, `getTownServiceDailyChallenge(serviceId, dateKey)`.
- Produces: `AnimalErrandDefinition`, `animalErrands`, and `animalErrandsByNpcId`.
- Produces modal variants `townService` and `townPassport`.

- [ ] **Step 1: Write the failing data test**

Assert exact service IDs `coffee`, `garden`, `lost-found`, `clinic`, `hotel`, `news-kiosk`, `snack-kiosk`, `postcard-kiosk`, and `train`; verify every definition has a unique hotspot, named character, two reply choices, at least two valid challenges, exactly one correct choice per challenge, and deterministic date selection. Assert five unique animal errands reference known NPC and service IDs.

- [ ] **Step 2: Verify RED**

Run: `node --experimental-strip-types src/data/townServices.test.mjs`

Expected: FAIL because the modules do not exist.

- [ ] **Step 3: Implement data definitions**

Use `hash = Array.from(dateKey + serviceId).reduce((sum, char) => sum + char.charCodeAt(0), 0)` and return `challenges[hash % challenges.length]`. Give each challenge `{ id, prompt, choices: [{ id, label }], correctChoiceId, successMessage, retryMessage }`.

- [ ] **Step 4: Connect stable world hotspots**

Assign hotspot IDs to `street-coffee-shop`, `street-gardening-shop`, `street-misc-shop`, `street-hospital`, `street-hotel`, the three kiosk items, and `rail-station`. Add matching hotspot records with `townService` variants. Change the existing Town Hall hotspot to `townPassport` while retaining its stable ID and world position.

- [ ] **Step 5: Verify GREEN**

Run: `node --experimental-strip-types src/data/townServices.test.mjs; node --experimental-strip-types src/data/hotspots.test.mjs; node --experimental-strip-types src/data/townLayout.test.mjs`

Expected: all exit 0.

### Task 2: Persistent Passport, Achievements, and Errand State

**Files:**
- Create: `src/game/townProgressStore.ts`
- Create: `src/game/townProgressStore.test.mjs`

**Interfaces:**
- Produces: `TownProgressState { serviceProgressById, totalStamps, animalErrandsByNpcId, unlockedAchievementIds, celebrationQueue }`.
- Produces pure functions `completeServiceForState`, `acceptAnimalErrandForState`, `claimAnimalErrandForState`, `normalizeTownProgressState`, `loadTownProgressState`, and `saveTownProgressState`.
- Produces Zustand actions `completeService`, `acceptAnimalErrand`, `claimAnimalErrand`, and `dismissAchievement`.

- [ ] **Step 1: Write failing service-state tests**

Assert the first daily completion returns `{ rewarded: true }`, increments count/stamps, and unlocks `first-shift`; a repeat on the same date returns `{ rewarded: false }`; the next date rewards again; completing the four main-street requirements unlocks `main-street-helper`; train unlocks `all-aboard`; every service unlocks `local-legend`.

- [ ] **Step 2: Write failing errand-state tests**

Assert accepting records the current linked completion count, prior service work does not finish the errand, a later completion marks it `ready`, claiming once marks it `claimed`, and all five claims unlock `delivery-club`. Unknown IDs must leave state unchanged.

- [ ] **Step 3: Write failing persistence tests**

Round-trip valid state through memory storage key `pastel-plaza-town-progress:v1`. Assert malformed JSON, unknown service IDs, negative counts, invalid dates, duplicate achievements, and persisted celebration entries normalize safely.

- [ ] **Step 4: Verify RED**

Run: `node --experimental-strip-types src/game/townProgressStore.test.mjs`

Expected: FAIL because the store does not exist.

- [ ] **Step 5: Implement minimal pure transitions and store wrapper**

Keep celebrations session-only by always loading `celebrationQueue: []`. Derive newly unlocked IDs after each successful service or claim, append only new IDs, and persist the normalized durable fields after every action.

- [ ] **Step 6: Verify GREEN**

Run the command from Step 4.

Expected: all assertions pass.

### Task 3: Existing Daily Quest Integration

**Files:**
- Modify: `src/data/questDefinitions.ts`
- Modify: `src/game/questStore.test.mjs`

**Interfaces:**
- Produces event types `COMPLETE_TOWN_SERVICE` and `COMPLETE_ANIMAL_ERRAND`.
- Produces quests `town-helper-rounds` (any two services), `station-check` (service ID `train`), and `animal-delivery` (one claimed errand).

- [ ] **Step 1: Write failing event-matching tests**

Create fixtures that select each new quest. Assert two service events cap Town Helper Rounds at 2, only metadata `{ id: "train" }` completes Station Check, and one `COMPLETE_ANIMAL_ERRAND` completes Animal Delivery.

- [ ] **Step 2: Verify RED**

Run: `node --experimental-strip-types src/game/questStore.test.mjs`

Expected: FAIL because the new event types and definitions do not exist.

- [ ] **Step 3: Add event types and definitions**

Reuse `questMatchesEvent` metadata filtering. Do not modify storage shape or version because selected quest IDs already normalize against the definition map.

- [ ] **Step 4: Verify GREEN**

Run the command from Step 2.

Expected: all assertions pass.

### Task 4: Building Conversation and Challenge UI

**Files:**
- Create: `src/ui/TownServiceModal.tsx`
- Create: `src/ui/TownPassport.tsx`
- Create: `src/ui/townServiceUi.test.mjs`
- Modify: `src/components/ui/ModalOverlay.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: `serviceId`, daily challenge data, `completeService`, `awardCoins`, and `recordQuestEvent`.
- Produces UI states `greeting`, `briefing`, `challenge`, `retry`, and `complete`.
- Produces passport progress and achievement list for the Town Hall modal.

- [ ] **Step 1: Write failing UI contract test**

Assert modal routing renders `TownServiceModal` for `townService` and `TownPassport` for `townPassport`; service UI includes two conversation reply buttons, `aria-live="polite"`, challenge choices, retry copy, and daily reward copy; passport UI includes all five achievement titles and progress semantics.

- [ ] **Step 2: Verify RED**

Run: `node src/ui/townServiceUi.test.mjs`

Expected: FAIL because the components and modal routes do not exist.

- [ ] **Step 3: Implement the conversation flow**

Use local React state for the selected reply, chosen challenge answer, and status. On a correct answer call `completeService(serviceId)`; only when its result is rewarded call `awardCoins(1)` and `recordQuestEvent("COMPLETE_TOWN_SERVICE", 1, { id: serviceId })`. A repeat completion displays practice success without awarding again.

- [ ] **Step 4: Implement passport view and styling**

Render stamp total, unique-services fraction, service rows with last completion, and achievement rows with locked/unlocked text. Extend existing modal typography, borders, colors, focus rings, and mobile breakpoint; use buttons at least 44px tall.

- [ ] **Step 5: Verify GREEN**

Run: `node src/ui/townServiceUi.test.mjs; npm run build`

Expected: test and build exit 0.

### Task 5: Animal Errand Round Trips

**Files:**
- Modify: `src/ui/NpcDialogueModal.tsx`
- Create: `src/ui/animalErrandUi.test.mjs`

**Interfaces:**
- Consumes: `animalErrandsByNpcId`, current errand status, `acceptAnimalErrand`, `claimAnimalErrand`, `awardCoins`, and `recordQuestEvent`.
- Produces buttons `Accept errand` and `Claim delivery reward` plus explicit active/ready/completed guidance.

- [ ] **Step 1: Write failing NPC UI contracts**

Assert the modal looks up the NPC errand, renders the linked service name, has accept and claim actions, gives two coins only after a successful claim, and records `COMPLETE_ANIMAL_ERRAND` with the NPC ID.

- [ ] **Step 2: Verify RED**

Run: `node src/ui/animalErrandUi.test.mjs`

Expected: FAIL because errand UI is absent.

- [ ] **Step 3: Implement four-state errand UI**

Available shows the request and accept button. Active names the exact destination. Ready asks the player to return the item and exposes claim. Claimed thanks the player. Keep the existing automatic friendship talk and reward logic intact.

- [ ] **Step 4: Verify GREEN**

Run: `node src/ui/animalErrandUi.test.mjs; node --experimental-strip-types src/game/npcFriendshipStore.test.mjs; npm run build`

Expected: all exit 0.

### Task 6: Achievement Celebration and App Integration

**Files:**
- Create: `src/ui/AchievementToast.tsx`
- Modify: `src/App.tsx`
- Modify: `src/ui/worldFeaturesUi.test.mjs`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: first ID in `celebrationQueue`, achievement definition lookup, and `dismissAchievement`.
- Produces a timed `role="status"` toast that is also dismissible.

- [ ] **Step 1: Write failing app contract assertions**

Assert `App` mounts `AchievementToast`, the toast has `role="status"`, renders achievement title/description, provides a close button, dismisses after a bounded timeout, and reduced-motion CSS removes entrance animation.

- [ ] **Step 2: Verify RED**

Run: `node src/ui/worldFeaturesUi.test.mjs`

Expected: FAIL because the toast is absent.

- [ ] **Step 3: Implement and style the toast**

Reset a 4.5-second timeout whenever the queue head changes, clear it on unmount, and consume one ID at a time. Place the toast away from the existing top-right HUD and mobile controls.

- [ ] **Step 4: Verify GREEN**

Run: `node src/ui/worldFeaturesUi.test.mjs; npm run build`

Expected: all exit 0.

### Task 7: Full Verification and Browser Gameplay QA

**Files:**
- Modify only files needed for defects proven during this task.

- [ ] **Step 1: Run every assertion test**

Run each tracked `*.test.mjs` with `node --experimental-strip-types`.

Expected: every test exits 0 with no assertion failures.

- [ ] **Step 2: Run production build**

Run: `npm run build`

Expected: TypeScript and Vite exit 0.

- [ ] **Step 3: Desktop gameplay walkthrough**

Start Vite, walk to Coffee Shop, complete a correct and incorrect choice, verify one daily coin only, accept Mallow's errand, complete Coffee again only after acceptance on a clean test state, claim the animal reward, open Town Hall, and complete the Train Station challenge.

- [ ] **Step 4: Mobile and accessibility walkthrough**

At a mobile viewport, verify buttons remain readable and touchable, modal content scrolls, focus is visible, status is conveyed in text, and no essential feedback relies on animation, sound, or color alone.

- [ ] **Step 5: Visual comparison and cleanup**

Capture the new service modal and passport. Inspect them alongside the existing Pastel Plaza screenshot with `view_image`; record at least five comparison points covering typography, palette, spacing, control geometry, and responsive behavior. Remove temporary QA artifacts not requested for delivery.

- [ ] **Step 6: Review diff scope**

Run: `git status --short` and `git diff --check`.

Expected: no whitespace errors and only feature-related files changed.
