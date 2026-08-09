import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const shinchanSource = readFileSync(new URL("./ShinchanModel.tsx", import.meta.url), "utf8");
const playerSource = readFileSync(new URL("../Player.tsx", import.meta.url), "utf8");
const shinchanGlb = readFileSync(new URL("../../../../public/models/shinchan.glb", import.meta.url));
const shinchanGlbJsonLength = shinchanGlb.readUInt32LE(12);
const shinchanGlbJson = JSON.parse(shinchanGlb.toString("utf8", 20, 20 + shinchanGlbJsonLength));
const loadedModelSource = shinchanSource.slice(
  shinchanSource.indexOf("function LoadedShinchanModel"),
  shinchanSource.indexOf("function ShinchanFallback"),
);
const fallbackSource = shinchanSource.slice(
  shinchanSource.indexOf("function ShinchanFallback"),
  shinchanSource.indexOf("useGLTF.preload"),
);

assert.match(shinchanSource, /ModelErrorBoundary/, "Shinchan model load failures are caught by an error boundary");
assert.match(shinchanSource, /fallback=\{<ShinchanFallback\s*\/>\}/, "the boundary renders Shinchan fallback geometry");
assert.match(shinchanSource, /resetKey=\{SHINCHAN_MODEL\}/, "the boundary resets when the model URL changes");
assert.match(shinchanSource, /function LoadedShinchanModel/, "the suspending GLTF loader remains inside the boundary");
assert.match(loadedModelSource, /scale=\{SHINCHAN_MODEL_SCALE\}/, "only the loaded rig uses the GLB authoring scale");
assert.doesNotMatch(fallbackSource, /SHINCHAN_MODEL_SCALE/, "fallback geometry remains visible at its authored unit scale");

assert.match(playerSource, /lastAnimationStateRef/, "Player tracks the last dispatched animation state");
assert.doesNotMatch(
  playerSource,
  /setAnimationState\(\(current\)/,
  "Player does not invoke the React setter on every frame",
);

assert.ok(shinchanGlb.byteLength <= 1_000_000, "Shinchan stays below the 1 MB loading budget");
assert.deepEqual(
  shinchanGlbJson.animations.map((animation) => animation.name).sort(),
  ["idle", "jump", "run", "walk"],
  "the compressed model retains every locomotion clip",
);
assert.ok(
  shinchanGlbJson.extensionsRequired?.includes("EXT_meshopt_compression"),
  "the lightweight model keeps mesh compression enabled",
);
