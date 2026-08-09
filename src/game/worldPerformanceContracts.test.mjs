import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const sourceFiles = [
  new URL("../components/scene/DailyCoins.tsx", import.meta.url),
  new URL("../components/scene/HiddenStars.tsx", import.meta.url),
  new URL("../world/InteractiveObjectWrapper.tsx", import.meta.url),
];

for (const sourceFile of sourceFiles) {
  const source = readFileSync(sourceFile, "utf8");
  assert.equal(source.includes("<pointLight"), false, `${sourceFile.pathname} must not contain <pointLight`);
}

const interactiveSource = readFileSync(new URL("../world/InteractiveObjectWrapper.tsx", import.meta.url), "utf8");
const plazaWorldSource = readFileSync(new URL("../components/scene/PlazaWorld.tsx", import.meta.url), "utf8");
assert.match(interactiveSource, /scaleFeedback = true/, "interactive objects enable scale feedback by default");
assert.match(interactiveSource, /scaleFeedback && \(hovered \|\| active\) \? 1\.045 : 1/, "scale feedback can be disabled without disabling interaction");
assert.match(plazaWorldSource, /scaleFeedback=\{false\}/, "the welcome tent and camp portal keep their authored scale");
