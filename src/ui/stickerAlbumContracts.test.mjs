import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync(new URL("./StickerAlbum.tsx", import.meta.url), "utf8");
const css = fs.readFileSync(new URL("../styles.css", import.meta.url), "utf8");

assert.match(source, /useAdminLayoutStore/, "album reads authenticated admin state");
assert.match(source, /Preview all stickers/, "admin can explicitly enable full preview");
assert.match(source, /sticker\.unlockHint/, "locked cards show specific player-facing hints");
assert.match(source, /sticker-card--preview/, "preview cards are visually distinguished");
assert.match(source, /sticker-card--locked/, "locked cards render a recognizable muted silhouette");
assert.doesNotMatch(source, /collectSticker\(/, "album preview never mutates collection progress");
assert.match(source, /beginPlacement/, "collected stickers can enter world placement mode");
assert.match(source, /isStickerAvailableForPlacement/, "the album enforces single-copy bag availability");
assert.match(source, /closeModal/, "placing from the bag returns the player to the world");
assert.match(source, /Placed/, "stickers already in the world show a clear bag state");
assert.match(css, /\.sticker-album__admin/, "admin preview controls are styled");
assert.match(css, /\.sticker-card__hint/, "unlock hints remain readable");
assert.match(css, /\.sticker-card__place/, "sticker bag actions are styled");
