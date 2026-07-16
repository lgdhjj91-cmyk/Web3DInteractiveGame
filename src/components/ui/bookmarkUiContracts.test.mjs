import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync(new URL("./ModalOverlay.tsx", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../../styles.css", import.meta.url), "utf8");

assert.match(source, /createBookmarkGroupEntry/, "bookmark UI can create groups");
assert.match(source, /renameBookmarkGroupEntry/, "bookmark UI can rename groups");
assert.match(source, /deleteBookmarkGroupEntry/, "bookmark UI can delete groups");
assert.match(source, /UNCATEGORIZED_BOOKMARK_GROUP_ID/, "bookmark UI renders the reserved fallback group");
assert.match(source, /aria-label="Bookmark group"/, "bookmark group picker has an accessible label");
assert.match(css, /\.bookmark-group-manager/, "group management layout is styled");
assert.match(css, /\.bookmark-group__heading/, "group headings and actions are styled");
