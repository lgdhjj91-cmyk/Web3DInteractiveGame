# Animation, Editor Controls, and Storage Design

## Goal

Correct the windmill and watermill animations, improve the selected-object editing experience without removing world dragging, add vertical positioning, and preserve purchased items through an explicit counted storage bag.

## Scope

This change covers the build-mode windmill and watermill assets, selected-object controls, drag behavior, editor persistence, and asset-library placement. It does not change quest rewards, coin earning, or the price of buying a new asset.

## Model Animation

The supplied windmill and watermill GLBs each contain one merged mesh with no named child meshes or animation tracks. The current windmill rotates an off-center wrapper, which makes the blades orbit vertically. The current watermill leaves the model static and adds a separate procedural wheel beside it.

The build will derive static and rotating geometry from the existing models. The rotating part will have its geometry translated around the visual hub so its group origin is the axle. Runtime animation will rotate only that group in the correct local plane.

- The windmill keeps its existing procedural tower and source-model blades. The blade pivot is centered on the visible hub, eliminating the up/down orbit.
- The watermill removes the procedural add-on wheel. Its existing wheel geometry is separated from the building geometry and rotates around its own axle.
- Animation speed remains calm and continuous and does not affect the placed object's editor transform.

The derived geometry remains local to the asset implementation and introduces no new runtime dependency.

## Selected-Object Controls

The selected-object editor becomes a bottom-right floating panel instead of sharing the crowded top toolbar. It stays above touch controls on small screens and uses wrapping groups with larger click targets and readable labels.

Controls are grouped by purpose:

- Rotate: left and right.
- Size: smaller and larger.
- Height: down and up.
- Item actions: copy, store, delete, and done.

The top build toolbar retains the Walk/Build switch, drag hint, selection hint, and reset-layout action. Existing pointer dragging remains the primary X/Z positioning interaction.

Delete is visually destructive and requires confirmation before permanent removal. Store is distinct and non-destructive.

## Height and Dragging

Height controls update only the selected object's Y coordinate using a small fixed step and bounded safe range. Existing rotation and scale controls keep their current step behavior.

Ground-plane dragging updates X/Z while preserving the object's current Y coordinate. The selection indicator remains near the ground plane and dragging continues to record the existing move quest event.

## Counted Storage Bag

Editor state adds a persisted bag keyed by asset ID with non-negative integer counts.

- Store removes the selected scene instance and increments that asset's bag count by one.
- Place from Bag decrements the count and creates a fresh scene instance near the player at the asset's default scale and rotation, charging zero coins.
- Buy from Shop follows the existing placement path and charges the asset's current build cost.
- Copy continues to create a newly purchased copy and charges coins.
- Delete permanently removes an instance and does not refund coins or add it to the bag.
- Reset Layout resets placed objects but does not erase the bag, preventing an unrelated layout action from destroying owned inventory.

The asset library presents separate Bag and Shop sections. Bag entries show their available count and are disabled or omitted at zero. Successful placement selects the new instance and remains in build mode.

## Persistence and Compatibility

The existing Zustand persistence key remains unchanged. Persisted data expands from placed objects to placed objects plus bag counts. Older saves without bag data hydrate with an empty bag. Invalid or negative stored counts are treated as zero at the state boundary.

## Failure Handling

- A Shop placement that cannot spend the required coins leaves objects and bag unchanged and shows the existing insufficient-coins feedback.
- A Bag placement with no available count returns failure without creating an object or charging coins.
- Store, delete, and transform actions do nothing when no object is selected.
- Model-part derivation has a development-time verification check so a missing rotating component cannot silently recreate the extra-wheel fallback.

## Testing and Acceptance Criteria

Automated tests will cover:

- storing increments the correct count and removes only the selected instance;
- bag placement decrements the count, creates one instance, and does not spend coins;
- shop placement and copy retain their existing coin behavior;
- permanent deletion does not affect bag counts;
- height updates are bounded and preserve X/Z;
- pointer-drag position calculation preserves Y;
- older persisted state remains valid with an empty bag;
- source/UI checks confirm the separate Store and Delete actions and Bag/Shop presentation.

Visual verification will confirm:

- windmill blades spin around the visible hub without bobbing;
- only the waterwheel already belonging to the watermill rotates, with no additional wheel;
- the selected-object panel is readable at desktop and mobile widths and does not obstruct the Walk/Build switch;
- dragging, rotation, resizing, height adjustment, copy, storage, deletion confirmation, and re-placement all remain usable.
