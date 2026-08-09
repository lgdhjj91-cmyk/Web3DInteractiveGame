# Room Layout Admin Design

## Goal

Allow an authenticated admin to correct the room's whiteboard and three picture-frame transforms without editing code, and make the room exit reachable and visually aligned with its interaction hotspot.

## Scope

The existing Admin panel will be available in both the town and room. In the room it will edit four items: the whiteboard, left wall frame, right wall frame, and photo frame. Each item exposes X, Y (height), Z, turn, and uniform size controls. Overrides persist in the existing browser-local admin layout data and can be reset per item.

The room exit's authored position will move left. The visible door glow, hotspot marker, proximity calculation, and scene transition will all resolve from the same room-layout definition so a future adjustment cannot separate the door visual from the usable exit.

## Architecture

Add static room layout definitions for the four editable decorations and the exit. Extend the admin layout asset union and base-transform lookup to cover town and room assets while preserving the existing storage format and password. Room rendering reads resolved transforms from the admin store. Room hotspot generation reads those same resolved transforms for decoration labels and reads the shared exit definition for the door.

The Admin panel derives its title and selectable assets from the active scene. Town behavior remains unchanged; room tabs and the picker show only room assets. Direct numeric controls remain the editing mechanism because the current town editor already uses them and they provide precise height and size adjustment.

## Data Flow

1. Admin selects a room item and changes a numeric field.
2. The admin store validates and saves the complete transform to local storage.
3. `RoomWorld` rerenders the item's group with the resolved transform.
4. Room hotspot resolution rerenders the matching label and uses the resolved X/Z position and scaled marker height/radius.
5. Reset removes only that item's override and restores its authored room transform.

## Exit Behavior

The exit position is a shared authored constant used by both `DoorGlow` and the `room-exit` hotspot. It will be shifted left from the current location while remaining inside the room movement bounds. The interaction radius remains forgiving enough for the player to enter it and press `E` to return to town.

## Validation

Automated tests will first cover room asset eligibility, transform persistence/reset, hotspot synchronization, and the shared exit position. After implementation, the existing test scripts and production build must pass. Rendered QA will verify the room loads without overlay or relevant console errors, each admin control visibly moves/resizes its selected object, its hotspot follows, reset restores defaults, and the player can approach the shifted door and exit with `E`.

## Non-goals

This change does not add freeform 3D drag handles, non-uniform scaling, new authentication, cloud persistence, or collision physics.
