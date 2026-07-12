# Home Interactions Design

## Goal

Make the exterior home read as a proper house beside the player character, then turn the room into a small interactive personal space backed by localStorage.

## Scope

- Increase the town house model scale so it is clearly larger than Shinchan and other player characters.
- Adjust the home hotspot marker, radius, and return spawn position if needed to match the larger model.
- Add room hotspots for the photo frame, computer, whiteboard, and bed.
- Keep the existing door hotspot for leaving the room.
- Persist room content in localStorage first so Firebase can later replace the storage layer with minimal UI changes.

## Room Interactions

- Photo frame: the player can upload an image. The app stores a data URL and displays it in the modal on later visits in the same browser.
- Computer: the player can add, remove, and open bookmark URLs. Bookmarks persist in the same browser.
- Whiteboard: the player can write and save a memo. The memo persists in the same browser.
- Bed: the player can click sleep. The app records a simple rested status and closes or updates the modal with a short sleep result.

## Architecture

Reuse the existing hotspot system in `src/data/hotspots.ts`, `src/components/scene/HotspotMarkers.tsx`, and `src/components/scene/Player.tsx`. The new room objects become normal room-scene hotspots with custom modal variants.

Add a focused room content store in `src/store/roomContentStore.ts`. The store owns the localStorage key, schema version, defaults, validation, and save/load actions. UI components consume store actions instead of calling localStorage directly.

Extend `ModalOverlay` with small custom room modal components. This keeps the 3D scene simple and keeps interaction content in React UI where forms, file upload, links, and textarea controls are easier to maintain.

## Data Model

Use one versioned localStorage key:

`pastel-plaza-room-content:v1`

Stored fields:

- `photoDataUrl: string | null`
- `bookmarks: Array<{ id: string; title: string; url: string }>`
- `whiteboardMemo: string`
- `sleepCount: number`
- `lastSleptAt: string | null`

The store catches localStorage read/write errors and falls back to defaults.

## Testing

- Add unit tests for room content defaults, photo persistence, bookmark add/remove behavior, whiteboard memo persistence, and sleep state updates.
- Extend hotspot tests so the new room hotspot IDs, variants, and usable radii are stable.
- Run the existing test files and `npm run build`.
- Run the app locally and visually check that the house is larger and the room interactions are reachable.

## Future Firebase Path

Later Firebase work should replace the persistence implementation behind the same room content actions. Modal components should not need to know whether data comes from localStorage or Firebase.
