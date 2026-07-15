import assert from "node:assert/strict";
import * as roomContentStore from "./roomContentStore.ts";
import {
  ROOM_CONTENT_STORAGE_KEY,
  addBookmark,
  createDefaultRoomContent,
  loadRoomContent,
  removeBookmark,
  savePhoto,
  saveRoomContent,
  saveWallFramePhoto,
  saveWhiteboardDrawing,
  saveWhiteboardMemo,
  sleepInBed,
} from "./roomContentStore.ts";

class MemoryStorage {
  values = new Map();

  getItem(key) {
    return this.values.has(key) ? this.values.get(key) : null;
  }

  setItem(key, value) {
    this.values.set(key, value);
  }

  removeItem(key) {
    this.values.delete(key);
  }
}

const defaults = createDefaultRoomContent();

assert.deepEqual(defaults, {
  photoDataUrl: null,
  wallFramePhotos: { left: null, right: null },
  bookmarkGroups: [],
  bookmarks: [],
  whiteboardMemo: "",
  whiteboardDrawingDataUrl: null,
  sleepCount: 0,
  lastSleptAt: null,
});

const storage = new MemoryStorage();
assert.deepEqual(loadRoomContent(storage), defaults, "missing localStorage content loads defaults");

const withPhoto = savePhoto(defaults, "data:image/png;base64,abc123");
assert.equal(withPhoto.photoDataUrl, "data:image/png;base64,abc123", "photo data URL is saved");
assert.equal(saveWallFramePhoto(defaults, "left", "data:image/png;base64,left").wallFramePhotos.left, "data:image/png;base64,left", "left wall frame photo is saved");
assert.equal(saveWallFramePhoto(defaults, "right", "data:image/png;base64,right").wallFramePhotos.right, "data:image/png;base64,right", "right wall frame photo is saved");

const withMemo = saveWhiteboardMemo(withPhoto, "Buy milk\nCall mom");
assert.equal(withMemo.whiteboardMemo, "Buy milk\nCall mom", "whiteboard memo is saved");
assert.equal(saveWhiteboardDrawing(withMemo, "data:image/png;base64,drawing").whiteboardDrawingDataUrl, "data:image/png;base64,drawing", "whiteboard drawing is saved");

const withBookmark = addBookmark(withMemo, { title: "OpenAI", url: "https://openai.com" });
assert.equal(withBookmark.bookmarks.length, 1, "bookmark is added");
assert.equal(withBookmark.bookmarks[0].title, "OpenAI");
assert.equal(withBookmark.bookmarks[0].url, "https://openai.com/");
assert.match(withBookmark.bookmarks[0].id, /^bookmark-/);

const withoutBookmark = removeBookmark(withBookmark, withBookmark.bookmarks[0].id);
assert.equal(withoutBookmark.bookmarks.length, 0, "bookmark is removed by id");

const slept = sleepInBed(withBookmark, new Date("2026-07-10T04:05:06.000Z"));
assert.equal(slept.sleepCount, 1, "sleep count increments");
assert.equal(slept.lastSleptAt, "2026-07-10T04:05:06.000Z", "sleep timestamp is saved");

saveRoomContent(storage, slept);
assert.deepEqual(loadRoomContent(storage), slept, "saved room content loads from the versioned key");
assert.ok(storage.values.has(ROOM_CONTENT_STORAGE_KEY), "room content uses the exported versioned storage key");

assert.equal(typeof roomContentStore.createBookmarkGroup, "function", "bookmark groups can be created");
assert.equal(typeof roomContentStore.renameBookmarkGroup, "function", "bookmark groups can be renamed");
assert.equal(typeof roomContentStore.deleteBookmarkGroup, "function", "bookmark groups can be deleted safely");
assert.equal(roomContentStore.UNCATEGORIZED_BOOKMARK_GROUP_ID, "uncategorized", "uncategorized uses a stable reserved ID");

const legacyStorage = new MemoryStorage();
legacyStorage.setItem(ROOM_CONTENT_STORAGE_KEY, JSON.stringify({
  ...defaults,
  bookmarks: [{ id: "legacy", title: "Legacy", url: "https://example.com" }],
}));
assert.equal(
  loadRoomContent(legacyStorage).bookmarks[0].groupId,
  roomContentStore.UNCATEGORIZED_BOOKMARK_GROUP_ID,
  "legacy bookmarks migrate to Uncategorized"
);

const withGroup = roomContentStore.createBookmarkGroup(defaults, " AI ");
const aiGroup = withGroup.bookmarkGroups[0];
assert.equal(aiGroup.name, "AI", "group names are trimmed");
assert.match(aiGroup.id, /^bookmark-group-/, "groups receive stable generated IDs");
assert.equal(roomContentStore.createBookmarkGroup(withGroup, "   "), withGroup, "blank group names are rejected");

const renamedGroup = roomContentStore.renameBookmarkGroup(withGroup, aiGroup.id, " Research ");
assert.equal(renamedGroup.bookmarkGroups[0].name, "Research", "custom groups can be renamed");
assert.equal(
  roomContentStore.renameBookmarkGroup(renamedGroup, roomContentStore.UNCATEGORIZED_BOOKMARK_GROUP_ID, "Other"),
  renamedGroup,
  "Uncategorized cannot be renamed"
);

const groupedBookmark = addBookmark(renamedGroup, { title: "OpenAI", url: "https://openai.com", groupId: aiGroup.id });
assert.equal(groupedBookmark.bookmarks[0].groupId, aiGroup.id, "bookmarks can be assigned to a custom group");
const deletedGroup = roomContentStore.deleteBookmarkGroup(groupedBookmark, aiGroup.id);
assert.equal(deletedGroup.bookmarkGroups.length, 0, "deleted custom groups are removed");
assert.equal(
  deletedGroup.bookmarks[0].groupId,
  roomContentStore.UNCATEGORIZED_BOOKMARK_GROUP_ID,
  "deleting a group preserves its bookmarks in Uncategorized"
);

const invalidGroupBookmark = addBookmark(defaults, { title: "Fallback", url: "https://example.org", groupId: "missing" });
assert.equal(
  invalidGroupBookmark.bookmarks[0].groupId,
  roomContentStore.UNCATEGORIZED_BOOKMARK_GROUP_ID,
  "unknown group assignments normalize to Uncategorized"
);

storage.setItem(ROOM_CONTENT_STORAGE_KEY, "{bad json");
assert.deepEqual(loadRoomContent(storage), defaults, "invalid stored JSON falls back to defaults");
