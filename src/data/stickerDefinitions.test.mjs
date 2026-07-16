import assert from "node:assert/strict";
import { stickerDefinitions } from "./stickerDefinitions.ts";

assert.equal(stickerDefinitions.length, 21, "the album keeps all 21 designed stickers");
assert.equal(
  new Set(stickerDefinitions.map((sticker) => sticker.imageSrc)).size,
  stickerDefinitions.length,
  "every sticker uses its own artwork"
);
assert.ok(
  stickerDefinitions.every((sticker) => typeof sticker.unlockHint === "string" && sticker.unlockHint.length >= 12),
  "every sticker has a useful player-facing hint"
);
assert.ok(
  stickerDefinitions.every((sticker) => !/World exploration|camp-hidden|friendship$/i.test(sticker.unlockHint)),
  "hints do not expose generic copy or internal IDs"
);
assert.ok(
  stickerDefinitions.every((sticker) => sticker.unlockEvent && typeof sticker.unlockEvent.type === "string" && typeof sticker.unlockEvent.id === "string"),
  "every sticker has a reachable unlock event"
);
