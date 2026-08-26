import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("./WorldModels.tsx", import.meta.url), "utf8");
assert.match(source, /bladeRef\.current\.rotation\.x \+=/);
assert.match(source, /wheelRef\.current\.rotation\.x \+=/);
const watermillSource = source.slice(source.indexOf("export function WatermillModel"), source.indexOf("export function StallModel"));
assert.doesNotMatch(watermillSource, /<torusGeometry/);
assert.doesNotMatch(source, /The source GLB is mostly a blade assembly/);
assert.match(source, /Latern_Path\.glb[\s\S]*<pointLight/, "lantern path posts light the ground after dark");
assert.match(source, /function LightChainModel[\s\S]*<meshBasicMaterial/, "string bulbs remain visibly bright after dark");
