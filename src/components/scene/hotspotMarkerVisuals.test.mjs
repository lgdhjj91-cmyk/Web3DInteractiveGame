import assert from "node:assert/strict";
import { HOTSPOT_MARKER_VISUALS } from "./hotspotMarkerVisuals.ts";

assert.equal(HOTSPOT_MARKER_VISUALS.idle.color, "#d7eff2", "idle hotspot circles use a readable light pastel blue");
assert.ok(HOTSPOT_MARKER_VISUALS.idle.opacity >= 0.26, "idle hotspot circles remain visible over the blue plaza floor");
assert.equal(HOTSPOT_MARKER_VISUALS.near.color, "#fff4c8", "near hotspot circles retain the warm interaction cue");
assert.ok(HOTSPOT_MARKER_VISUALS.near.opacity > HOTSPOT_MARKER_VISUALS.idle.opacity, "near hotspot circles remain the strongest state");
