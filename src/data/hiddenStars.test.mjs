import assert from "node:assert/strict";
import { getHiddenStarSpawns, HIDDEN_STAR_PICKUP_RADIUS } from "./hiddenStars.ts";

const stars = getHiddenStarSpawns();

assert.equal(stars.length, 3, "Star Finder has three world pickups");
assert.ok(HIDDEN_STAR_PICKUP_RADIUS >= 2.5, "stars are easy to collect once the player walks into their glow");
assert.equal(new Set(stars.map((star) => star.id)).size, stars.length, "each hidden star has a stable unique id");
for (const star of stars) {
  assert.ok(star.position[1] >= 0.7, `${star.id} floats above the grass where it can be seen`);
  assert.ok(star.scale[0] >= 0.7, `${star.id} has an obvious pickup scale`);
}
