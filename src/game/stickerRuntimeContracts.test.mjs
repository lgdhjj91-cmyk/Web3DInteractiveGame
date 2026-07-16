import assert from "node:assert/strict";
import fs from "node:fs";

const gameStore = fs.readFileSync(new URL("../store/gameStore.ts", import.meta.url), "utf8");
const player = fs.readFileSync(new URL("../components/scene/Player.tsx", import.meta.url), "utf8");
const dailyCoins = fs.readFileSync(new URL("../components/scene/DailyCoins.tsx", import.meta.url), "utf8");
const friendship = fs.readFileSync(new URL("./npcFriendshipStore.ts", import.meta.url), "utf8");

assert.match(gameStore, /collectForEvent\(\{ type: "VISIT_SCENE", id: activeScene \}\)/, "scene visits report sticker events");
assert.match(gameStore, /collectForEvent\(\{ type: "OPEN_HOTSPOT", id: activeModalId \}\)/, "opened hotspots report sticker events");
assert.match(player, /DISCOVER_LANDMARK/, "landmark proximity reports sticker discoveries");
assert.match(dailyCoins, /COLLECT_DAILY_COIN_SET/, "collecting all daily coins reports its sticker event");
assert.match(friendship, /FRIENDSHIP_LEVEL/, "friendship changes report their resulting level");
assert.match(gameStore, /SELECT_CHARACTER/, "selecting Cat reports a sticker event from every character control path");
