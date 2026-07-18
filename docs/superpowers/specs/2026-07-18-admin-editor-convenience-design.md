# Admin Editor Convenience Design

## Goal

Make repeated Admin editing faster and safer while keeping the existing frontend-only architecture suitable for this test game.

## Authentication

The game reads a fixed password from `VITE_ADMIN_PASSWORD`. Players cannot create or change the password in the UI. A successful login stores only a password-derived unlock marker in `sessionStorage`, so closing and reopening the Admin panel or refreshing the current browser session does not require another password. Closing the browser session clears the marker. Changing the configured password invalidates existing markers. When no password is configured, Admin reports that configuration is missing.

Local environment files remain uncommitted. The repository supplies `.env.example` and ignores `.env` and `.env.local`.

## Asset Classification and Editing

Objects whose stable IDs occur in `DEFAULT_BUILD_OBJECTS` are default town objects. They appear in the Town asset picker alongside authored town assets and do not appear in the User-placed asset picker. Objects added later remain user-placed assets.

Default town objects reset to their baked transform from `DEFAULT_BUILD_OBJECTS`. A user-placed object captures an editing baseline when selected in Admin and Reset restores that complete transform, including metadata. Selection changes replace the baseline.

Selected placed objects expose Reset, Copy, and confirmed Delete actions in Admin. Admin copying is free; Build-mode copying retains its coin cost and quest behavior. Deleting works for both default and user-placed objects.

## Duplicate Names

Copies use a stable base label and the next available positive integer: `Grey Road Tile 1`, `Grey Road Tile 2`, and so on. Legacy trailing `Copy` chains are normalized when persisted editor data is migrated. Existing unrelated numeric names remain intact.

## Numeric Editing

Admin number inputs hold local draft text so intermediate decimal states such as `0.` are accepted. A valid value commits on blur or Enter. Invalid or out-of-range drafts revert to the current value. Inputs use decimal input hints and permit arbitrary typed precision while retaining useful spinner increments.

## Testing

Store tests cover configured-password verification, session unlock markers, default-object classification/reset, free Admin copy/delete, numbered naming, and legacy-label migration. UI contract tests cover the new controls and editable numeric draft behavior. The full node test suite and production build provide final verification.
