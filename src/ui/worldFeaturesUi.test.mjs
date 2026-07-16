import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = (name) => readFileSync(new URL(name, import.meta.url), "utf8");
const app = read("../App.tsx");
const dock = read("./WorldFeatureDock.tsx");
const album = read("./StickerAlbum.tsx");
const npc = read("./NpcDialogueModal.tsx");
const photo = read("./PhotoModeOverlay.tsx");

assert.match(app, /WorldFeatureDock/, "the global feature dock is mounted");
assert.match(app, /PhotoModeOverlay/, "photo controls are mounted at the app level");
assert.match(app, /FadeTransition/, "scene changes render a fade layer");
assert.match(dock, /aria-label="Open sticker album"/);
assert.match(dock, /aria-label="Open daily mail"/);
assert.match(dock, /SoundToggle/);
assert.match(album, /loading="lazy"/, "album artwork is lazy loaded");
assert.match(album, /aria-label=.*locked/i, "locked stickers have an accessible label");
assert.match(npc, /friendship/i);
assert.match(npc, /Already talked today/);
assert.match(photo, /aria-label="Take screenshot"/);
assert.match(photo, /aria-label="Reset photo camera"/);
assert.match(photo, /photoFrameOptions/);
assert.match(
  photo,
  /document\.querySelector<HTMLCanvasElement>\("\.game-canvas canvas"\)/,
  "photo capture selects the canvas rendered inside the R3F wrapper",
);
assert.doesNotMatch(photo, /canvas\.game-canvas/, "photo capture does not expect the wrapper class on the canvas");
