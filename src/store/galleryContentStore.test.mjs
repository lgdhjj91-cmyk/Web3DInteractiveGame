import assert from "node:assert/strict";
import {
  GALLERY_CONTENT_STORAGE_KEY,
  addGalleryItem,
  createDefaultGalleryContent,
  loadGalleryContent,
  removeGalleryItem,
  saveGalleryContent,
} from "./galleryContentStore.ts";

class MemoryStorage {
  values = new Map();

  getItem(key) {
    return this.values.has(key) ? this.values.get(key) : null;
  }

  setItem(key, value) {
    this.values.set(key, value);
  }
}

const defaults = createDefaultGalleryContent();
assert.deepEqual(defaults, { items: [] }, "gallery starts empty");

const storage = new MemoryStorage();
assert.deepEqual(loadGalleryContent(storage), defaults, "missing localStorage content loads defaults");

const withText = addGalleryItem(defaults, { text: "First memory" });
assert.equal(withText.items.length, 1, "text gallery item is added");
assert.equal(withText.items[0].text, "First memory");
assert.equal(withText.items[0].photoDataUrl, null);
assert.match(withText.items[0].id, /^gallery-/);

const withPhoto = addGalleryItem(withText, { photoDataUrl: "data:image/png;base64,abc123" });
assert.equal(withPhoto.items.length, 2, "photo gallery item is added");
assert.equal(withPhoto.items[1].text, "");
assert.equal(withPhoto.items[1].photoDataUrl, "data:image/png;base64,abc123");

const withoutText = removeGalleryItem(withPhoto, withPhoto.items[0].id);
assert.deepEqual(
  withoutText.items.map((item) => item.id),
  [withPhoto.items[1].id],
  "gallery item is removed by id"
);

saveGalleryContent(storage, withPhoto);
assert.deepEqual(loadGalleryContent(storage), withPhoto, "saved gallery content loads from the versioned key");
assert.ok(storage.values.has(GALLERY_CONTENT_STORAGE_KEY), "gallery content uses the exported versioned storage key");

storage.setItem(
  GALLERY_CONTENT_STORAGE_KEY,
  JSON.stringify({
    items: [
      { id: "gallery-good", text: "Hello", photoDataUrl: null },
      { id: "bad-photo", text: "", photoDataUrl: 12 },
      { id: "bad-id", text: "Nope", photoDataUrl: null },
    ],
  })
);
assert.deepEqual(
  loadGalleryContent(storage),
  { items: [{ id: "gallery-good", text: "Hello", photoDataUrl: null }] },
  "stored gallery content is normalized"
);

storage.setItem(GALLERY_CONTENT_STORAGE_KEY, "{bad json");
assert.deepEqual(loadGalleryContent(storage), defaults, "invalid stored JSON falls back to defaults");
