import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync(new URL("./StickerPlacementHud.tsx", import.meta.url), "utf8");
const app = fs.readFileSync(new URL("../App.tsx", import.meta.url), "utf8");
const canvas = fs.readFileSync(new URL("../components/GameCanvas.tsx", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../styles.css", import.meta.url), "utf8");

for (const label of ["Cancel", "Rotate", "Smaller", "Larger", "Move", "Return to bag"]) {
  assert.match(source, new RegExp(label), `placement controls expose ${label}`);
}
assert.match(source, /activeStickerId/, "HUD explains active new placement mode");
assert.match(source, /movingPlacementId/, "HUD explains move mode");
assert.match(source, /selectedPlacementId/, "HUD edits the selected world sticker");
assert.match(app, /StickerPlacementHud/, "the main app renders placement controls");
assert.match(canvas, /<Suspense fallback=\{null\}>\s*<PlacedStickerLayer \/>\s*<\/Suspense>/, "loading sticker art never suspends the whole 3D world");
assert.match(css, /\.sticker-placement-hud/, "placement controls have a dedicated responsive layout");
assert.match(css, /@media \(max-width: 720px\)/, "placement controls participate in mobile layout rules");
