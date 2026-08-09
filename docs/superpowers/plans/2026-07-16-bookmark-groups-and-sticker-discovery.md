# Bookmark Groups and Sticker Discovery Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add renameable bookmark groups, stable tent/camp portal sizing, distinct discoverable stickers, complete unlock paths, and an admin-only sticker preview.

**Architecture:** Extend the versioned room-content normalizer with stable group IDs and pure group operations, then adapt the existing modal to render groups without replacing the bookmark store. Keep the shared 3D interaction wrapper and add an opt-out for scale feedback at the two portal call sites. Centralize sticker unlock metadata and event-to-sticker resolution in the sticker domain, while the existing game actions report discovery events. The album remains read-only and derives admin preview from the existing authenticated admin store.

**Tech Stack:** React 19, TypeScript 5.8, Zustand 5, React Three Fiber, Node `assert` tests run through `tsx`, CSS, ImageGen-generated PNG/WebP assets.

## Global Constraints

- Keep `pastel-plaza-room-content:v1` and migrate legacy bookmark data through normalization.
- Uncategorized uses a reserved stable ID and cannot be renamed or deleted.
- Deleting a custom group moves its bookmarks to Uncategorized.
- Only the welcome tent and camp portal disable scale feedback.
- Every sticker has one unique image path, a specific player hint, and a reachable unlock trigger.
- Admin preview must not mutate collection progress, rewards, coins, or local storage.
- Preserve unrelated changes already present in the dirty worktree.
- Add no new runtime dependencies.

---

### Task 1: Bookmark Group Domain and Migration

**Files:**
- Modify: `src/store/roomContentStore.ts`
- Test: `src/store/roomContentStore.test.mjs`

**Interfaces:**
- Produces: `UNCATEGORIZED_BOOKMARK_GROUP_ID`, `RoomBookmarkGroup`, `createBookmarkGroup(content, name)`, `renameBookmarkGroup(content, groupId, name)`, `deleteBookmarkGroup(content, groupId)`, and bookmarks with `groupId`.
- Consumes: the current `RoomContent`, `RoomBookmark`, `loadRoomContent`, `saveRoomContent`, and Zustand store pattern.

- [ ] **Step 1: Write failing migration and group-operation tests**

Extend the test imports with the new constant and functions. Assert that defaults contain no custom groups, legacy bookmarks normalize to Uncategorized, new groups have stable generated IDs, rename trims the name, deletion reassigns links, and reserved/unknown groups are safe no-ops.

```js
assert.deepEqual(defaults.bookmarkGroups, []);

storage.setItem(ROOM_CONTENT_STORAGE_KEY, JSON.stringify({
  ...defaults,
  bookmarks: [{ id: "legacy", title: "Legacy", url: "https://example.com" }],
}));
assert.equal(loadRoomContent(storage).bookmarks[0].groupId, UNCATEGORIZED_BOOKMARK_GROUP_ID);

const withGroup = createBookmarkGroup(defaults, " AI ");
const aiGroup = withGroup.bookmarkGroups[0];
assert.equal(aiGroup.name, "AI");
assert.match(aiGroup.id, /^bookmark-group-/);

const renamed = renameBookmarkGroup(withGroup, aiGroup.id, "Research");
assert.equal(renamed.bookmarkGroups[0].name, "Research");

const grouped = addBookmark(renamed, {
  title: "OpenAI",
  url: "https://openai.com",
  groupId: aiGroup.id,
});
const afterDelete = deleteBookmarkGroup(grouped, aiGroup.id);
assert.equal(afterDelete.bookmarks[0].groupId, UNCATEGORIZED_BOOKMARK_GROUP_ID);
assert.equal(afterDelete.bookmarkGroups.length, 0);
```

- [ ] **Step 2: Run the store test and verify RED**

Run: `npx tsx src/store/roomContentStore.test.mjs`

Expected: FAIL because the group exports and fields do not exist.

- [ ] **Step 3: Implement the group model and pure operations**

Add `bookmarkGroups: RoomBookmarkGroup[]`, add `groupId` to `RoomBookmark`, accept an optional `groupId` when adding a bookmark, and normalize references against known custom IDs plus the reserved ID. Generate group IDs with the same timestamp/random convention used by bookmarks. Reject blank names by returning the original content. Add store actions that persist the pure-operation result.

```ts
export const UNCATEGORIZED_BOOKMARK_GROUP_ID = "uncategorized";

export type RoomBookmarkGroup = { id: string; name: string };

export function deleteBookmarkGroup(content: RoomContent, groupId: string): RoomContent {
  if (groupId === UNCATEGORIZED_BOOKMARK_GROUP_ID || !content.bookmarkGroups.some((group) => group.id === groupId)) return content;
  return {
    ...content,
    bookmarkGroups: content.bookmarkGroups.filter((group) => group.id !== groupId),
    bookmarks: content.bookmarks.map((bookmark) => bookmark.groupId === groupId
      ? { ...bookmark, groupId: UNCATEGORIZED_BOOKMARK_GROUP_ID }
      : bookmark),
  };
}
```

- [ ] **Step 4: Run the store test and verify GREEN**

Run: `npx tsx src/store/roomContentStore.test.mjs`

Expected: PASS.

- [ ] **Step 5: Commit the bookmark domain**

```powershell
git add -- src/store/roomContentStore.ts src/store/roomContentStore.test.mjs
git commit -m "feat: add persistent bookmark groups"
```

### Task 2: Grouped Bookmark Modal

**Files:**
- Modify: `src/components/ui/ModalOverlay.tsx`
- Modify: `src/styles.css`
- Test: `src/components/ui/bookmarkUiContracts.test.mjs`

**Interfaces:**
- Consumes: Task 1 store fields/actions and `UNCATEGORIZED_BOOKMARK_GROUP_ID`.
- Produces: a group selector, Add group form, grouped bookmark sections, inline rename, and safe delete controls.

- [ ] **Step 1: Add a failing source-contract test**

Create a test that reads `ModalOverlay.tsx` and asserts the group selector, add, rename, and delete actions are wired, and that `styles.css` contains grouped section classes.

```js
import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync(new URL("./ModalOverlay.tsx", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../../styles.css", import.meta.url), "utf8");
assert.match(source, /createBookmarkGroupEntry/);
assert.match(source, /renameBookmarkGroupEntry/);
assert.match(source, /deleteBookmarkGroupEntry/);
assert.match(source, /UNCATEGORIZED_BOOKMARK_GROUP_ID/);
assert.match(source, /aria-label="Bookmark group"/);
assert.match(css, /\.bookmark-group/);
```

- [ ] **Step 2: Run the UI contract and verify RED**

Run: `npx tsx src/components/ui/bookmarkUiContracts.test.mjs`

Expected: FAIL because the group UI is absent.

- [ ] **Step 3: Implement grouped bookmark controls**

Subscribe to groups and store actions in `ComputerBookmarksModal`. Keep selected group state valid when groups change. Render Uncategorized plus custom groups, keep empty groups visible, provide a compact add-group row, and use an inline rename state keyed by group ID. Deletion calls the store action directly because the domain guarantees link preservation.

```tsx
<select aria-label="Bookmark group" value={groupId} onChange={(event) => setGroupId(event.target.value)}>
  <option value={UNCATEGORIZED_BOOKMARK_GROUP_ID}>Uncategorized</option>
  {bookmarkGroups.map((group) => <option key={group.id} value={group.id}>{group.name}</option>)}
</select>
```

Add responsive CSS for `.bookmark-group-manager`, `.bookmark-group`, `.bookmark-group__heading`, and the widened form selector while matching the existing cream, mint, and rose palette.

- [ ] **Step 4: Run focused tests and build**

Run:

```powershell
npx tsx src/components/ui/bookmarkUiContracts.test.mjs
npx tsx src/store/roomContentStore.test.mjs
npm run build
```

Expected: both tests PASS and the production build exits 0.

- [ ] **Step 5: Commit the grouped modal**

```powershell
git add -- src/components/ui/ModalOverlay.tsx src/components/ui/bookmarkUiContracts.test.mjs src/styles.css
git commit -m "feat: organize bookmarks into editable groups"
```

### Task 3: Stable Tent and Camp Portal Scale

**Files:**
- Modify: `src/world/InteractiveObjectWrapper.tsx`
- Modify: `src/components/scene/PlazaWorld.tsx`
- Test: `src/game/worldPerformanceContracts.test.mjs`

**Interfaces:**
- Produces: optional `scaleFeedback?: boolean`, defaulting to `true`.
- Consumes: the two portal wrapper instances in `EditableTownAsset`.

- [ ] **Step 1: Add failing portal-scale contracts**

Extend the existing source contract to assert the wrapper supports the flag and that the portal call site passes `scaleFeedback={false}`.

```js
const plazaWorldSource = fs.readFileSync(new URL("../components/scene/PlazaWorld.tsx", import.meta.url), "utf8");
assert.match(interactiveSource, /scaleFeedback = true/);
assert.match(interactiveSource, /scaleFeedback \? 1\.045 : 1/);
assert.match(plazaWorldSource, /scaleFeedback=\{false\}/);
```

- [ ] **Step 2: Run the contract and verify RED**

Run: `npx tsx src/game/worldPerformanceContracts.test.mjs`

Expected: FAIL because `scaleFeedback` is not implemented.

- [ ] **Step 3: Implement the opt-out and use it on portals**

Accept the optional prop, retain cursor/click behavior, and compute a target of `1` when disabled. Pass the false flag only inside the branch shared by `main-welcome-tent` and `camp-collection`.

```ts
const target = scaleFeedback && (hovered || active) ? 1.045 : 1;
```

- [ ] **Step 4: Run the contract and verify GREEN**

Run: `npx tsx src/game/worldPerformanceContracts.test.mjs`

Expected: PASS.

- [ ] **Step 5: Commit the portal behavior**

```powershell
git add -- src/world/InteractiveObjectWrapper.tsx src/components/scene/PlazaWorld.tsx src/game/worldPerformanceContracts.test.mjs
git commit -m "fix: keep camp portals stable on hover"
```

### Task 4: Sticker Definitions and Unlock Resolver

**Files:**
- Modify: `src/data/stickerDefinitions.ts`
- Modify: `src/game/stickerCollectionStore.ts`
- Test: `src/game/stickerCollectionStore.test.mjs`
- Create: `src/data/stickerDefinitions.test.mjs`

**Interfaces:**
- Produces: `StickerUnlockEvent`, `collectStickersForEvent(state, event)`, `unlockHint`, `unlockEvent`, unique `/stickers/<sticker-id>.webp` paths, and set-completion bonus stickers.
- Consumes: existing collection normalization and reward handling.

- [ ] **Step 1: Write failing definition and resolver tests**

Validate that all 21 paths and hints are unique/non-generic and every unlock event is supported. Exercise representative event matching and the completion chain.

```js
assert.equal(new Set(stickerDefinitions.map((item) => item.imageSrc)).size, stickerDefinitions.length);
assert.ok(stickerDefinitions.every((item) => item.unlockHint.length >= 12));
assert.ok(stickerDefinitions.every((item) => !/World exploration|camp-hidden/i.test(item.unlockHint)));

const campResult = collectStickersForEvent(createDefaultStickerCollectionState(), { type: "VISIT_SCENE", id: "campArea" });
assert.ok(campResult.state.collectedStickerIds.includes("sticker-nature-cloud"));
```

Complete all Nature stickers and assert Pastel Comet is collected as the set-completion bonus without duplicate rewards.

- [ ] **Step 2: Run sticker tests and verify RED**

Run:

```powershell
npx tsx src/data/stickerDefinitions.test.mjs
npx tsx src/game/stickerCollectionStore.test.mjs
```

Expected: FAIL because the metadata and resolver do not exist.

- [ ] **Step 3: Add exact unlock metadata**

Represent unlocks with a discriminated event object shared by definitions and runtime calls. Use event types `COLLECT_HIDDEN_STAR`, `VISIT_SCENE`, `COLLECT_DAILY_COIN_SET`, `OPEN_HOTSPOT`, `DISCOVER_LANDMARK`, `FRIENDSHIP_LEVEL`, `SELECT_CHARACTER`, and `COMPLETE_SET`. Set `unlockHint` copy to the exact actions approved in the design.

```ts
export type StickerUnlockEvent = {
  type: "DISCOVER_LANDMARK" | "OPEN_HOTSPOT" | "VISIT_SCENE" | "SELECT_CHARACTER" | "COMPLETE_SET" | "COLLECT_HIDDEN_STAR" | "COLLECT_DAILY_COIN_SET" | "FRIENDSHIP_LEVEL";
  id: string;
  level?: number;
};
```

- [ ] **Step 4: Implement pure event collection and set bonuses**

Match definitions against an event, collect every newly matched sticker, then enqueue a `COMPLETE_SET` event for each first completion. Return the final state plus all newly collected IDs and completed set IDs. Adapt the Zustand `collectSticker` action to use the same internal collector so current hidden-star and friendship calls remain compatible.

- [ ] **Step 5: Run sticker tests and verify GREEN**

Run:

```powershell
npx tsx src/data/stickerDefinitions.test.mjs
npx tsx src/game/stickerCollectionStore.test.mjs
```

Expected: PASS.

- [ ] **Step 6: Commit the sticker domain**

```powershell
git add -- src/data/stickerDefinitions.ts src/data/stickerDefinitions.test.mjs src/game/stickerCollectionStore.ts src/game/stickerCollectionStore.test.mjs
git commit -m "feat: define complete sticker unlock paths"
```

### Task 5: Connect Runtime Sticker Events

**Files:**
- Modify: `src/game/stickerCollectionStore.ts`
- Modify: `src/store/gameStore.ts`
- Modify: `src/components/scene/Player.tsx`
- Modify: `src/components/scene/DailyCoins.tsx`
- Modify: `src/game/npcFriendshipStore.ts`
- Modify: `src/components/ui/CharacterSwitcher.tsx`
- Test: `src/game/stickerRuntimeContracts.test.mjs`

**Interfaces:**
- Consumes: Task 4 `collectStickersForEvent` through a store action `collectForEvent(event)`.
- Produces: runtime reports for camp entry, campfire/notice opening, landmark discovery, five daily coins, friendship level, and Cat selection.

- [ ] **Step 1: Add failing runtime source contracts**

Read the runtime sources and assert each required event is reported. Keep checks narrow enough to allow local refactoring.

```js
assert.match(gameStore, /collectForEvent\(\{ type: "VISIT_SCENE", id: activeScene \}\)/);
assert.match(gameStore, /collectForEvent\(\{ type: "OPEN_HOTSPOT", id: activeModalId \}\)/);
assert.match(characterSwitcher, /SELECT_CHARACTER/);
assert.match(player, /DISCOVER_LANDMARK/);
assert.match(dailyCoins, /COLLECT_DAILY_COIN_SET/);
assert.match(friendship, /FRIENDSHIP_LEVEL/);
```

- [ ] **Step 2: Run the runtime contract and verify RED**

Run: `npx tsx src/game/stickerRuntimeContracts.test.mjs`

Expected: FAIL because event reporting is absent.

- [ ] **Step 3: Wire event reporting into existing successful actions**

Call `collectForEvent` only after the corresponding action succeeds. Add town landmark discovery circles to the existing `recordLocationVisits` path rather than adding another frame loop. When `collectDailyCoin` succeeds, read the updated daily coin count and emit `COLLECT_DAILY_COIN_SET` with ID `all-five` at five. Use the resulting friendship level after a successful talk. Report Cat selection from the switcher's selected next ID.

- [ ] **Step 4: Run runtime and domain tests**

Run:

```powershell
npx tsx src/game/stickerRuntimeContracts.test.mjs
npx tsx src/game/stickerCollectionStore.test.mjs
npx tsx src/game/npcFriendshipStore.test.mjs
```

Expected: PASS.

- [ ] **Step 5: Commit runtime unlocks**

```powershell
git add -- src/game/stickerCollectionStore.ts src/store/gameStore.ts src/components/scene/Player.tsx src/components/scene/DailyCoins.tsx src/game/npcFriendshipStore.ts src/components/ui/CharacterSwitcher.tsx src/game/stickerRuntimeContracts.test.mjs
git commit -m "feat: award stickers from world discoveries"
```

### Task 6: Sticker Album Hints and Admin Preview

**Files:**
- Modify: `src/ui/StickerAlbum.tsx`
- Modify: `src/styles.css`
- Test: `src/ui/stickerAlbumContracts.test.mjs`

**Interfaces:**
- Consumes: `unlockHint`, `rarity`, collection state, and `useAdminLayoutStore(state => state.isUnlocked)`.
- Produces: locked silhouettes, actionable tips, collected details, and non-mutating admin preview.

- [ ] **Step 1: Write a failing album contract**

```js
assert.match(source, /useAdminLayoutStore/);
assert.match(source, /Preview all stickers/);
assert.match(source, /sticker\.unlockHint/);
assert.match(source, /sticker-card--preview/);
assert.doesNotMatch(source, /collectSticker\(/);
```

- [ ] **Step 2: Run the album contract and verify RED**

Run: `npx tsx src/ui/stickerAlbumContracts.test.mjs`

Expected: FAIL because preview and specific hints are absent.

- [ ] **Step 3: Implement presentation-only preview**

Use local component state for `previewAll`, reset it when admin locks, and calculate `revealed = unlocked || (isAdminUnlocked && previewAll)`. Keep progress calculations tied only to actual collected IDs. Render a banner and checkbox only for authenticated admin sessions. Locked artwork loads the individual image with a muted CSS class rather than a generic question tile.

- [ ] **Step 4: Add responsive and state styles**

Add `.sticker-album__admin`, `.sticker-card--locked`, `.sticker-card--preview`, `.sticker-card__hint`, and rarity badge styles. Ensure two-column mobile cards preserve readable hint text without line clamping it to an unusable fragment.

- [ ] **Step 5: Run the album contract and build**

Run:

```powershell
npx tsx src/ui/stickerAlbumContracts.test.mjs
npm run build
```

Expected: PASS and build exit 0.

- [ ] **Step 6: Commit the album**

```powershell
git add -- src/ui/StickerAlbum.tsx src/ui/stickerAlbumContracts.test.mjs src/styles.css
git commit -m "feat: clarify sticker hints and admin preview"
```

### Task 7: Generate and Integrate Sticker Artwork

**Files:**
- Create: `public/stickers/sticker-nature-leaf.webp`
- Create: `public/stickers/sticker-nature-mushroom.webp`
- Create: `public/stickers/sticker-nature-sun.webp`
- Create: `public/stickers/sticker-nature-cloud.webp`
- Create: `public/stickers/sticker-nature-flower.webp`
- Create: `public/stickers/sticker-nature-moon.webp`
- Create: `public/stickers/sticker-town-fountain.webp`
- Create: `public/stickers/sticker-town-tent.webp`
- Create: `public/stickers/sticker-town-shop.webp`
- Create: `public/stickers/sticker-town-bench.webp`
- Create: `public/stickers/sticker-town-lantern.webp`
- Create: `public/stickers/sticker-town-windmill.webp`
- Create: `public/stickers/sticker-animal-cow.webp`
- Create: `public/stickers/sticker-animal-sheep.webp`
- Create: `public/stickers/sticker-animal-pig.webp`
- Create: `public/stickers/sticker-animal-llama.webp`
- Create: `public/stickers/sticker-animal-cat.webp`
- Create: `public/stickers/sticker-animal-bird.webp`
- Create: `public/stickers/sticker-rare-comet.webp`
- Create: `public/stickers/sticker-rare-crown.webp`
- Create: `public/stickers/sticker-rare-frame.webp`

**Interfaces:**
- Consumes: Task 4 image paths.
- Produces: 21 square, readable, consistently padded project assets.

- [ ] **Step 1: Generate four style-consistent set sheets**

Use built-in ImageGen with the current screenshots as style references. Generate Nature, Town, Animal, and Rare sheets on a perfectly flat chroma-key background. Each cell contains one centered object, no text, no shared background, generous padding, a cream die-cut outline, cozy low-poly pastel rendering, and no watermark.

- [ ] **Step 2: Inspect each generated sheet**

Check subject count, ordering, silhouettes, palette match, absence of text/watermarks, and that no subject uses the selected key color. Regenerate a set once with a targeted correction if ordering or subject identity is ambiguous.

- [ ] **Step 3: Split and normalize the assets**

Copy generated sheets into `tmp/imagegen/`, remove the flat key with the installed imagegen helper, split equal grid cells using the bundled Pillow runtime, crop transparent padding consistently, center each subject on a square canvas, and save lossless WebP files under `public/stickers/`.

- [ ] **Step 4: Validate all final files**

Use a local validation command to assert 21 files exist, each is square, each has alpha, corner alpha is zero, and subject coverage is between 25% and 90%. Create a contact sheet and inspect it with the local image viewer.

- [ ] **Step 5: Run definition tests and build**

Run:

```powershell
npx tsx src/data/stickerDefinitions.test.mjs
npm run build
```

Expected: PASS and build exit 0.

- [ ] **Step 6: Commit generated assets**

```powershell
git add -- public/stickers/sticker-*.webp
git commit -m "feat: add individual pastel sticker artwork"
```

### Task 8: Full Verification and Browser QA

**Files:**
- Modify only if a focused regression is found in the files already listed above.
- Create: `outputs/qa/bookmark-groups.png`
- Create: `outputs/qa/sticker-album-normal.png`
- Create: `outputs/qa/sticker-album-admin.png`
- Create: `outputs/qa/camp-portal-stable.png`

**Interfaces:**
- Consumes: all prior tasks.
- Produces: passing full checks and visual evidence.

- [ ] **Step 1: Run every project test file**

Run all `*.test.mjs` files through `npx tsx`, stopping on the first failure. Then run `npm run build` and `git diff --check`.

Expected: all tests PASS, build exit 0, no whitespace errors.

- [ ] **Step 2: Start the Vite development server**

Run: `npm run dev -- --port 4173`

Expected: Vite reports `http://127.0.0.1:4173/`.

- [ ] **Step 3: Verify bookmark behavior in the browser**

Enter the room, open Computer, create AI and Work groups, add links to each, rename Work to Research, delete AI, and confirm its bookmark moves to Uncategorized. Reload and confirm persistence. Capture `outputs/qa/bookmark-groups.png`.

- [ ] **Step 4: Verify portal behavior**

Return to town, record the welcome tent and camp portal appearance before and during hover/near state, and confirm neither changes scale while clicks still enter the scenes. Capture `outputs/qa/camp-portal-stable.png`.

- [ ] **Step 5: Verify sticker album states**

Open the album as a normal player and confirm locked cards show unique silhouettes and specific hints. Unlock admin, enable Preview all stickers, confirm all 21 full-color assets and descriptions display while progress counts remain unchanged, then lock admin and confirm preview disappears. Capture normal and admin screenshots.

- [ ] **Step 6: Stop the server and review the final diff**

Confirm only requested source, test, asset, QA, spec, and plan files changed. Report unrelated pre-existing dirty files separately and do not stage them.

