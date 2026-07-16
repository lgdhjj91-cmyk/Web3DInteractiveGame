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
assert.match(css, /\.sticker-album__admin/, "admin preview controls are styled");
assert.match(css, /\.sticker-card__hint/, "unlock hints remain readable");
