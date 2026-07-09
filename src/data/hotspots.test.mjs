import assert from "node:assert/strict";
import { hotspots } from "./hotspots.ts";

const animalHotspots = hotspots.filter((hotspot) => hotspot.modal.variant === "animal");

assert.equal(animalHotspots.length, 4, "four animal hotspots are registered");
assert.deepEqual(
  animalHotspots.map((hotspot) => hotspot.id),
  ["animal-cow", "animal-sheep", "animal-pig", "animal-llama"],
  "animal hotspots keep stable ids for interaction"
);

for (const hotspot of animalHotspots) {
  assert.ok(hotspot.label.includes(":"), `${hotspot.id} has a speech bubble style label`);
  assert.ok(hotspot.radius >= 1.5, `${hotspot.id} has a usable interaction radius`);
  assert.equal(typeof hotspot.markerHeight, "number", `${hotspot.id} sets a bubble height above the model`);
}
