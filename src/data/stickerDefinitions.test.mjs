import assert from "node:assert/strict";
import { stickerDefinitions, stickerSets } from "./stickerDefinitions.ts";

assert.deepEqual(stickerSets.map((set) => [set.id, set.size]), [["nature", 6], ["town", 6], ["animal", 7], ["rare", 3], ["special", 4]]);
assert.equal(stickerDefinitions.length, 26, "the album includes Clover and four Barnyard Magic stickers");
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

const specialStickers = stickerDefinitions.filter((sticker) => sticker.setId === "special");
assert.deepEqual(
  specialStickers.map((sticker) => sticker.unlockEvent),
  ["nature", "town", "animal", "rare"].map((id) => ({ type: "COMPLETE_SET", id })),
  "Barnyard Magic unlocks from four different completed sets without a cycle",
);
assert.ok(stickerDefinitions.some((sticker) => sticker.id === "sticker-animal-chicken" && sticker.unlockEvent.id === "animal-chicken"));
assert.match(
  stickerDefinitions.find((sticker) => sticker.id === "sticker-rare-frame")?.unlockHint ?? "",
  /seven/i,
  "Animal completion hints stay accurate after adding Clover",
);
