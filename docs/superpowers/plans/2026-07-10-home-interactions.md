# Home Interactions Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the town house visibly larger and add localStorage-backed interactive room objects.

**Architecture:** Reuse existing hotspot and modal systems. Add one focused room content store that owns versioned localStorage persistence, then add modal variants for photo, bookmarks, whiteboard, and bed.

**Tech Stack:** React 19, TypeScript, Vite, Zustand, React Three Fiber, Node assert tests run through `tsx`.

## Global Constraints

- Use localStorage first under `pastel-plaza-room-content:v1`.
- Store only the room fields needed by the UI.
- Wrap all localStorage reads and writes in `try/catch`.
- Keep Firebase migration possible by routing UI through store actions.
- Do not modify unrelated dirty files.

---

### Task 1: Room Content Store

**Files:**
- Create: `src/store/roomContentStore.ts`
- Test: `src/store/roomContentStore.test.mjs`

**Interfaces:**
- Produces: `ROOM_CONTENT_STORAGE_KEY`, `createDefaultRoomContent()`, `loadRoomContent(storage)`, `saveRoomContent(storage, content)`, `addBookmark(content, input)`, `removeBookmark(content, id)`, `savePhoto(content, dataUrl)`, `saveWhiteboardMemo(content, memo)`, `sleepInBed(content, now)`.

- [ ] Write a failing test that asserts default data, save/load, bookmark add/remove, photo save, memo save, and bed sleep state.
- [ ] Run `npx tsx src/store/roomContentStore.test.mjs` and verify it fails because the module does not exist.
- [ ] Implement the pure store helpers and localStorage-safe load/save wrappers.
- [ ] Re-run `npx tsx src/store/roomContentStore.test.mjs` and verify it passes.

### Task 2: Room Hotspot Registration

**Files:**
- Modify: `src/types.ts`
- Modify: `src/data/hotspots.ts`
- Modify: `src/data/hotspots.test.mjs`

**Interfaces:**
- Consumes: Modal variants `"photoFrame"`, `"computerBookmarks"`, `"whiteboardMemo"`, `"bedSleep"`.
- Produces: stable room hotspot IDs `room-photo-frame`, `room-computer`, `room-whiteboard`, `room-bed`.

- [ ] Write a failing hotspot test for the four room hotspots, variants, marker heights, and usable radii.
- [ ] Run `npx tsx src/data/hotspots.test.mjs` and verify it fails because the room hotspots do not exist.
- [ ] Extend `ModalContent.variant` with the four room modal variants.
- [ ] Add the four room hotspots near the visible room objects.
- [ ] Re-run `npx tsx src/data/hotspots.test.mjs` and verify it passes.

### Task 3: Room Modal UI

**Files:**
- Modify: `src/components/ui/ModalOverlay.tsx`
- Modify: `src/styles.css`

**Interfaces:**
- Consumes: room content helpers from `src/store/roomContentStore.ts`.
- Produces: modal forms for photo upload, bookmark management, memo editing, and sleep action.

- [ ] Add modal variant rendering branches for the four room interactions.
- [ ] Use `FileReader.readAsDataURL` for photo uploads and store the resulting data URL.
- [ ] Add bookmark form validation that requires a URL parseable by `new URL()`.
- [ ] Add textarea save behavior for the whiteboard memo.
- [ ] Add bed sleep behavior using `new Date().toISOString()`.
- [ ] Add CSS for compact form rows, image preview, bookmarks, and memo textarea.

### Task 4: Exterior House Scale

**Files:**
- Modify: `src/components/scene/models/WorldModels.tsx`
- Modify: `src/data/hotspots.ts`

**Interfaces:**
- Consumes: existing `HouseModel` and `house` hotspot.
- Produces: larger house model with aligned hotspot marker and entry radius.

- [ ] Increase `HouseModel` scale from `1.65` to about `2.85`.
- [ ] Raise the home marker height and radius so the larger house is easy to enter.
- [ ] Adjust the room return spawn position so the player appears outside the bigger house.

### Task 5: Verification

**Files:**
- No new files.

- [ ] Run `npx tsx src/store/roomContentStore.test.mjs`.
- [ ] Run `npx tsx src/data/hotspots.test.mjs`.
- [ ] Run `npm run build`.
- [ ] Start the local dev server and visually check the town and room.
