import assert from "node:assert/strict";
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

storage.setItem(ROOM_CONTENT_STORAGE_KEY, "{bad json");
assert.deepEqual(loadRoomContent(storage), defaults, "invalid stored JSON falls back to defaults");
