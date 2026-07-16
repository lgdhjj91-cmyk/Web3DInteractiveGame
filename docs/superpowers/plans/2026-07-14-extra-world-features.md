# Extra World Features Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add the nine requested friendship, collection, feedback, daily-content, interior-scene, and photo features without rebuilding the existing world systems.

**Architecture:** Extend the existing Zustand and data-module patterns with versioned localStorage stores. Keep 3D actors declarative and thin, route interactions through the existing hotspot/game store, and render dedicated UI overlays from `App.tsx`. Preserve the legacy `town` scene as the outside scene while adding `tentRoom` and `campArea` scene IDs.

**Tech Stack:** React 19, TypeScript, Zustand 5, React Three Fiber, Three.js, native CSS, Node test runner.

## Global Constraints

- Do not replace existing movement, build mode, quests, coins, inventory, guestbook/gallery, uploaded frames, or day/night systems.
- Use localStorage only; do not add Firebase or a new dependency.
- Keep UI pastel, rounded, mobile-friendly, and keyboard accessible.
- Keep 3D animation procedural and lightweight; no physics, pathfinding, or postprocessing.
- Missing optional image/audio assets must fail quietly.

---

### Task 1: Persistent gameplay stores and deterministic content

**Files:**
- Create: `src/data/npcAnimals.ts`, `src/data/stickerDefinitions.ts`, `src/data/dailyMessages.ts`, `src/data/dailyQuotes.ts`
- Create: `src/game/npcFriendshipStore.ts`, `src/game/stickerCollectionStore.ts`, `src/game/dailyMessageStore.ts`, `src/game/photoModeStore.ts`
- Test: matching `*.test.mjs` files beside each module

- [ ] Write failing tests for daily friendship limits, level rewards, sticker set rewards, deterministic daily content, persisted mail state, and photo state.
- [ ] Run the focused tests and confirm failures are caused by missing modules.
- [ ] Implement versioned, normalized Zustand/localStorage stores and deterministic data helpers.
- [ ] Run focused tests and confirm they pass.

### Task 2: Sound and screenshot utilities

**Files:**
- Create: `src/audio/soundManager.ts`, `src/utils/captureScreenshot.ts`
- Test: `src/audio/soundManager.test.mjs`, `src/utils/captureScreenshot.test.mjs`

- [ ] Write failing contract tests for mute persistence, missing-file safety, filenames, and frame rendering.
- [ ] Implement lazy audio with a quiet Web Audio fallback and canvas screenshot composition.
- [ ] Run focused tests and confirm they pass.

### Task 3: Reusable 3D interaction and scene components

**Files:**
- Create: `src/world/InteractiveObjectWrapper.tsx`, `src/animation/IdleBob.tsx`, `src/game/PortalHotspot.tsx`
- Create: `src/scenes/TentRoomScene.tsx`, `src/scenes/CampAreaScene.tsx`
- Modify: `src/components/GameCanvas.tsx`, `src/components/scene/PlazaWorld.tsx`, `src/components/scene/HiddenStars.tsx`, `src/data/hotspots.ts`, `src/store/gameStore.ts`

- [ ] Add contract tests for scene IDs, portals, and collectible-to-sticker mapping.
- [ ] Add subtle hover/tap state, procedural animal idle motion, and primitive interior scenes.
- [ ] Integrate portal transitions and preserve outside build mode.
- [ ] Run scene/data tests and TypeScript build.

### Task 4: Feature overlays and integration

**Files:**
- Create: `src/ui/NpcDialogueModal.tsx`, `src/ui/StickerAlbum.tsx`, `src/ui/SoundToggle.tsx`, `src/ui/DailyMailModal.tsx`, `src/ui/NoticeBoardModal.tsx`, `src/ui/FadeTransition.tsx`, `src/ui/PhotoModeButton.tsx`, `src/ui/PhotoModeOverlay.tsx`, `src/ui/WorldFeatureDock.tsx`
- Modify: `src/App.tsx`, `src/components/ui/ModalOverlay.tsx`, `src/ui/TopRightHUD.tsx`, `src/styles.css`

- [ ] Add UI contract tests for accessible labels and required controls.
- [ ] Implement modular overlays and connect all interaction events and sound cues.
- [ ] Hide normal UI in photo mode and expose minimal camera/capture controls.
- [ ] Verify responsive layout in desktop and mobile viewports.

### Task 5: Assets, regression checks, and handoff

**Files:**
- Create: `public/stickers/*`, `public/audio/README.md`
- Modify only integration files needed by failed regression tests.

- [ ] Add small placeholder sticker artwork and explicit replacement notes.
- [ ] Run all `*.test.mjs` files and `npm run build`.
- [ ] Exercise friendship, album, sound, mail, quote, both interiors, hover/idle feedback, and photo capture in the browser.
- [ ] Review the final diff for unrelated changes and preserve the pre-existing Shinchan modifications.
