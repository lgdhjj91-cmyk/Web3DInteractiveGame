import assert from "node:assert/strict";
import { assetsById } from "./assets.ts";
import { buildAssetIds } from "./assetRegistry.ts";

assert.equal(assetsById["path-stone"].buildCost, 0, "cream path stones are free build tiles");
assert.equal(assetsById.road.buildCost, 0, "grey road tiles are free build tiles");
assert.equal(assetsById["road-bend"].buildCost, 0, "curved grey road tiles are free build tiles");
assert.equal(assetsById["floor-stone"].buildCost, 0, "brown plaza tiles are free build tiles");
assert.equal(assetsById["wooden-deer"].buildCost, 2, "wooden deer statue costs two coins");

for (const assetId of ["waterfall", "pond", "canal", "animated-smoke", "river-flow", "lightbulb"]) {
  assert.ok(buildAssetIds.includes(assetId), `${assetId} is available in Build mode`);
  assert.ok(assetsById[assetId], `${assetId} has a registered definition`);
  assert.equal(assetsById[assetId].buildCost, 0, `${assetId} can be placed repeatedly without coins`);
}

assert.deepEqual(assetsById.pond.defaultScale, [0.04, 0.04, 0.04]);
assert.deepEqual(assetsById.waterfall.defaultScale, [0.08, 0.08, 0.08]);
assert.deepEqual(assetsById.canal.defaultScale, [0.000003, 0.000003, 0.000003]);
