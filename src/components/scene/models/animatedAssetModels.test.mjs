import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const source = readFileSync(new URL("./WorldModels.tsx", import.meta.url), "utf8");
assert.match(source, /bladeRef\.current\.rotation\.x \+=/);
assert.match(source, /wheelRef\.current\.rotation\.x \+=/);
const watermillSource = source.slice(source.indexOf("export function WatermillModel"), source.indexOf("export function StallModel"));
assert.doesNotMatch(watermillSource, /<torusGeometry/);
assert.doesNotMatch(source, /The source GLB is mostly a blade assembly/);
