# Animal Dialogue and Placeable Stickers Design

## Goal

Make every roaming barn animal reliably interactive at its visible position, include the new chicken in dialogue, friendship, and a completable mission, and turn collected stickers into useful single-copy decorations that can be attached to world surfaces and returned to the bag.

## Animal Interaction

The five barn animals are cow, sheep, pig, llama, and chicken. Each animal has a complete NPC definition, hotspot definition, dialogue, friendship progression, and sticker reward. The chicken also has a dedicated daily quest that completes by talking to it.

Roaming animals publish their live world positions to a small runtime registry. Player proximity checks use those live positions for animal hotspots while continuing to use authored positions for static hotspots. This keeps the interaction bubble, keyboard interaction, and dialogue attached to the animal the player can see.

Animals choose wander targets inside one shared elliptical barn habitat. The habitat is larger than the current per-animal circles so animals can explore the surrounding nature, but every target remains within the barn/nature boundary. Each animal keeps its own speed and marker height.

## Sticker Bag and Placement

Every collected sticker is one owned copy. A sticker is either available in the bag or placed in exactly one scene; it cannot exist in both states or be duplicated.

The album shows collected stickers with an availability state and a Place action. Choosing Place closes the modal and enters sticker placement mode. The next valid click on a ground, building, or scenery mesh creates a thin 2D plane using the sticker image, offset slightly from the hit surface and aligned to its surface normal. Placement can be cancelled without consuming the sticker.

Placed sticker records persist in local storage and contain the sticker ID, scene, position, surface orientation, rotation, and scale. Clicking a placed sticker opens compact controls to rotate, resize, move, or peel it off. Peeling removes the placement and returns the sticker to the bag. Changing scenes hides placements belonging to other scenes but preserves them.

Placement mode is unavailable for locked, uncollected, or already placed stickers. Invalid clicks leave placement mode active and show a short instruction. Build mode, admin dragging, photo mode, and open modals block sticker placement to prevent input conflicts.

## Special Set

Add a four-piece `Barnyard Magic` special set with original generated transparent 2D artwork matching the existing pastel sticker style. One sticker unlocks when each existing set is completed: Nature, Town, Animal, and Rare. These requirements are acyclic and all remain achievable through existing gameplay. Completing Barnyard Magic grants coins.

All collected stickers, including the new special set, use the same bag and placement rules.

## Quest Completion

Add a daily `Chicken Check-In` quest with a `TALK_TO_ANIMAL` event filtered to the chicken NPC ID. Talking to the chicken through its dialogue modal records the event and completes the quest when selected. Existing generic animal quests can also count the chicken.

Add a daily `Sticker Stylist` quest completed by successfully placing one sticker. Returning or moving a sticker does not falsely add placement progress.

## State and Compatibility

Sticker placement uses a new versioned local-storage key separate from collection progress. Invalid, duplicate, unknown, or malformed placement records are discarded during loading. Existing album and friendship saves remain compatible. The chicken starts with no friendship history for existing players.

## Testing

Tests cover live animal-position proximity, habitat-bounded roaming targets, complete NPC/hotspot coverage for every roaming animal, chicken quest matching, single-copy sticker ownership, placement persistence normalization, placed-to-bag return, special-set unlock reachability, and sticker placement quest events. A full build and browser smoke test verify surface placement, persistence after reload, removal, dialogue bubbles, and quest completion.
