# Bookmark Groups and Sticker Discovery Design

## Goal

Make room bookmarks easier to categorize, remove the distracting scale effect from the town tent and camp portals, and make the sticker album understandable and visually rewarding without weakening collection progress.

## Scope

- Add persistent bookmark groups that can be created, renamed, and deleted.
- Preserve bookmarks when a group is deleted by moving them to a permanent Uncategorized group.
- Remove scale feedback from the welcome tent and camp portal models only.
- Replace the four reused sticker placeholders with 21 distinct, style-matched sticker assets.
- Give every locked sticker a specific, truthful unlock hint and ensure every definition has a reachable unlock condition.
- Let an authenticated admin preview every sticker without collecting it or modifying progress.

## Bookmark Data Model

Room content will add a `bookmarkGroups` array. Each custom group has a stable `id` and a user-visible `name`. Each bookmark gains a `groupId` that points to one group.

The application will expose a permanent Uncategorized group through a stable reserved ID. It cannot be renamed or deleted. Existing stored bookmarks that do not have a `groupId`, and bookmarks referencing an unknown or deleted group, normalize into Uncategorized. The local-storage key remains unchanged so the normalization path performs an in-place backward-compatible migration.

Store operations will remain immutable and will cover:

- creating a non-empty group;
- renaming an existing custom group;
- deleting a custom group and reassigning its bookmarks to Uncategorized;
- adding a bookmark to the selected group;
- removing a bookmark.

Duplicate group names are allowed because stable IDs, rather than names, define identity. Leading and trailing whitespace is removed. Blank names are rejected.

## Bookmark Interface

The computer modal will keep its compact add-bookmark form and add a group selector. Group-management controls will sit above the bookmark list:

- a small field and Add group button;
- Rename and Delete actions on custom group headings;
- a permanent Uncategorized section without destructive controls.

Bookmarks are rendered beneath their group heading. Empty custom groups remain visible so they can be renamed, deleted, or selected for a new bookmark. Deleting a populated group immediately moves its links into Uncategorized and does not require deleting or recreating them.

## Portal Hover Behavior

`InteractiveObjectWrapper` will support disabling scale feedback while retaining cursor and click interaction. The welcome tent and camp portal instances will disable scaling. Animals, hidden stars, the mailbox, and the notice board retain their existing interaction feedback.

The portal models must remain at their authored scale whether the pointer is over them or the player is within interaction range.

## Sticker Artwork

Image generation will produce 21 distinct square sticker illustrations, one for every sticker definition. The visual direction is cozy pastel low-poly game art with simple readable silhouettes, soft cream outlines, restrained shading, no text, and no watermark. Colors and forms should feel native to the existing town and camp scenes.

Generation may use set-based contact sheets for consistency. Final assets will be split into individual files, cropped and normalized locally, validated visually, and saved under `public/stickers/` with stable filenames derived from sticker IDs. The application will reference those individual files directly.

## Sticker Discovery and Unlocks

Each sticker definition will contain a concise player-facing hint that names a real action or place. Generic labels such as "World exploration" and internal IDs such as `camp-hidden-star-b` will not appear in the album.

Existing working paths remain intact:

- three Nature stickers from the three hidden stars;
- four Animal stickers from reaching friendship level 3 with Mallow, Puff, Peaches, and Lumi.

The complete unlock mapping will be:

- Mint Leaf, Button Mushroom, and Pocket Sun: collect hidden stars A, B, and C respectively;
- Sleepy Cloud: enter Cozy Camp;
- Meadow Bloom: collect all five daily coins on one day;
- Camp Moon: interact with the campfire;
- Plaza Fountain, Welcome Tent, Collab Shop, Cozy Bench, Town Lantern, and Pastel Windmill: walk into the matching landmark's discovery radius;
- Mallow, Puff, Peaches, and Lumi: reach friendship level 3 with the matching animal;
- Guide Cat: switch the playable character to Cat;
- Quote Bird: open the daily Notice Board;
- Pastel Comet, Tiny Crown, and Starlight Frame: complete the Nature, Town, and Animal sets respectively.

The mapping will be centralized in sticker data so the album hint and runtime trigger cannot silently diverge. Discovery-radius rewards are one-time collection events, not modal interactions, so landmarks that do not currently open a modal remain obtainable.

Locked cards show the sticker's individual artwork as a muted silhouette, the label "Mystery sticker," and its actionable hint. Collected cards show full-color artwork, name, rarity, and description.

## Admin Preview

`StickerAlbum` will read the existing admin store's `isUnlocked` state. When admin access is unlocked, the album shows a `Preview all stickers` toggle and a clear preview banner.

Preview mode affects presentation only:

- it reveals every sticker's artwork, name, rarity, description, and hint;
- it does not call `collectSticker`;
- it does not alter collected IDs, completed sets, rewards, coins, or local storage;
- switching admin mode off removes preview access.

## Error Handling and Accessibility

- Invalid stored groups and group references normalize safely to Uncategorized.
- Bookmark and group forms show concise validation feedback without discarding typed values.
- Buttons and fields receive explicit accessible labels where their visible wording is ambiguous.
- Admin preview is represented by a real checkbox or pressed-state button and is keyboard operable.
- Missing sticker files retain a readable fallback rather than leaving an empty card.

## Testing and Verification

Automated tests will be written before implementation and will verify:

- legacy bookmark migration to Uncategorized;
- group creation and rename behavior;
- group deletion preserving bookmarks;
- bookmark assignment and normalization of invalid group references;
- the tent and camp portals explicitly disabling scale feedback;
- one unique asset path and a specific hint for every sticker;
- every sticker mapping to a supported unlock trigger;
- admin preview remaining a presentation-only state.

After unit and contract tests pass, the production build will be run. Browser verification will cover bookmark creation, rename and deletion, portal hover behavior, normal locked and unlocked album states, admin preview, responsive album layout, and final sticker artwork legibility.

## Non-Goals

- Nested bookmark groups or folders.
- Drag-and-drop bookmark sorting.
- Bulk bookmark import or export.
- Changing the admin password system.
- Automatically granting stickers when admin preview is enabled.
