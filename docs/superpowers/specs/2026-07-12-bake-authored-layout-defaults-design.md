# Bake Authored Layout Defaults Design

## Goal

Promote the two attached editor exports into the application's authored defaults so the user's carefully adjusted town, room, and build-object layout becomes the reset state for the project.

## Inputs

The attachment contains two independent JSON values:

- A user build-layout array with 23 objects: one wooden deer, seven grey road tiles, nine cream path tiles, and six brown plaza tiles.
- An admin-layout object with 49 transforms: 45 town assets and four room assets.

The attachment is an implementation input only. Runtime code will not read the attachment or add a JSON import workflow.

## Matching Rules

Admin transforms match authored town and room items by stable admin asset ID. Only IDs present in the admin export are changed; authored items absent from the export keep their current defaults.

User build objects match by their unique object ID. Labels are display text and are not identity. This is important because `Cream Path Tile Copy` and `Cream Path Tile Copy Copy` each occur more than once with different IDs and transforms. Every one of the 23 exported objects remains a separate default object. Labels containing `Copy` represent intentional new objects and are retained exactly.

## Authored Data

The 45 exported town transforms will replace the matching `position`, Y rotation, and effective scale in the static town layout. Each exported `scaleMultiplier` is applied to the item's current authored base scale so resetting the admin transform yields the same rendered size as the export.

The four exported room transforms will replace the static position, Y rotation, and scalar scale in the room layout.

The 23 user build objects will live in a focused default-build-layout data module as complete immutable authored records containing ID, asset ID, position, rotation, scale, label, and metadata. The editor store will clone these records before placing them into mutable Zustand state.

## Startup and Persistence

A fresh browser with no saved build layout starts with the 23 authored default objects. An existing browser with a persisted build layout keeps its saved objects, so deploying this change does not overwrite later work.

Existing saved admin overrides also remain valid. Because the new authored values equal the exported overrides, the rendered result remains unchanged. Resetting an admin item removes its override and returns it to the newly baked authored transform.

## Reset Layout

The destructive `Clear Layout` behavior is removed. The store action becomes `resetLayout` and replaces the current user build objects with fresh clones of all 23 authored defaults, clears selection, and leaves the editor usable. UI copy becomes `Reset Layout`. There is no action in this change that resets the user build layout to an empty array.

## Validation

Automated tests will verify:

- all 23 user object IDs and transforms match the attachment;
- repeated labels do not collapse objects;
- initial store state clones authored defaults;
- Reset Layout restores all defaults after edits, additions, or deletions;
- all 49 admin transforms are reflected by resolved authored town/room defaults;
- reset semantics and existing persistence behavior remain valid.

The production build and rendered browser flow must also pass. Rendered QA will confirm the baked objects appear in a fresh browser, Reset Layout restores them, and representative town and room admin resets return to the exported positions.

## Non-goals

This change does not add a general JSON importer, change asset models, merge duplicate labels, clear existing browser storage, remove future editing, or redesign the editor UI beyond replacing Clear Layout with Reset Layout.
