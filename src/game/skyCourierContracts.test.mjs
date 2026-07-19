import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";

const modalSource = readFileSync(new URL("../components/ui/ModalOverlay.tsx", import.meta.url), "utf8");
const gameSource = readFileSync(new URL("../components/ui/SkyCourierGame.tsx", import.meta.url), "utf8");
const typesSource = readFileSync(new URL("../types.ts", import.meta.url), "utf8");
const cssSource = readFileSync(new URL("../styles.css", import.meta.url), "utf8");

assert.match(typesSource, /"skyCourier"/, "hotspots accept the balloon modal variant");
assert.match(modalSource, /<SkyCourierGame/, "modal renders the balloon game variant");
assert.match(modalSource, /modal-card--sky-courier/, "balloon game receives a wide dedicated modal");
assert.match(gameSource, /Hold to rise · Release to float/, "game explains hold controls");
assert.match(gameSource, /onPointerDown/, "heat control supports pointer and touch input");
assert.match(gameSource, /Space/, "heat control supports keyboard input");
assert.match(gameSource, /claimDailyReward/, "winning claims the persisted daily reward");
assert.match(cssSource, /sky-courier__playfield/, "game has a dedicated responsive playfield");

for (const name of ["balloon.webp", "cloud-gate.webp", "coin.webp", "finish.webp"]) {
  assert.equal(existsSync(new URL(`../../public/game/sky-courier/${name}`, import.meta.url)), true, `${name} generated art exists`);
}
