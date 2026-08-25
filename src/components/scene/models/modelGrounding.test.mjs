import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const lowPolySource = readFileSync(new URL("./LowPolyModel.tsx", import.meta.url), "utf8");
const worldSource = readFileSync(new URL("./WorldModels.tsx", import.meta.url), "utf8");

assert.match(lowPolySource, /centerOnGround/);
assert.match(lowPolySource, /bounds\.getCenter/);
assert.match(worldSource, /assetId === "pond" \|\|\s*assetId === "waterfall"/);
assert.match(worldSource, /assetId === "music-shop-guitar-1"/);
assert.match(worldSource, /assetId === "music-shop-piano"/);
assert.match(worldSource, /centerOnGround=/);
