# Town Performance Task 4 Report: Camping GLB Static Merge

## Result

- Reduced `public/models/camping-collection.glb` from 263 rendered primitives to 18.
- Preserved 18,211 triangles, all 18 used materials, and the exact source bounds after export and reload.
- The optimizer validates the temporary GLB before atomically replacing the source file.
- `public/models/nature.glb` remains unchanged at the required SHA-256.

## TDD Evidence

The test was created before `scripts/optimizeCampingModel.mjs` existed.

RED command:

```text
node scripts/optimizeCampingModel.test.mjs
```

RED result: exit 1, Node v22.23.1.

```text
Error [ERR_MODULE_NOT_FOUND]: Cannot find module
'D:\Development\Web3DInteractiveGame\Web3DInteractiveGame\scripts\optimizeCampingModel.mjs'
imported from
D:\Development\Web3DInteractiveGame\Web3DInteractiveGame\scripts\optimizeCampingModel.test.mjs
```

The test covers two box meshes sharing a material under distinct transforms (including a parent transform), compatibility grouping, baked identity transforms, one merged 24-triangle geometry, preserved bounds, and a third 12-triangle box remaining separate because it uses a different material.

GREEN command:

```text
node scripts/optimizeCampingModel.test.mjs
```

GREEN result: exit 0.

```text
optimizeCampingModel tests passed
```

The first GREEN attempt identified that Three.js `BoxGeometry` has geometry groups even with a single material. The implementation was corrected to count such a mesh as one draw and allow safe single-material merging; multi-material meshes remain rejected. The same test then passed.

## Asset Optimization Metrics

Command:

```text
npm run optimize:camping
```

Result: exit 0.

```text
Before: rendered primitives=263, triangles=18211, materials=18, bounds min=[-2.6227738857269287, -0.7731894254684448, -2.892369031906128], max=[3.761143922805786, 2.9599509239196777, 2.1105380058288574]
After: rendered primitives=18, triangles=18211, materials=18, bounds min=[-2.6227738857269287, -0.7731894254684448, -2.892369031906128], max=[3.761143922805786, 2.9599509239196777, 2.1105380058288574]
Optimized GLB written atomically to D:\Development\Web3DInteractiveGame\Web3DInteractiveGame\public\models\camping-collection.glb
```

An independent `GLTFLoader` reload/assertion command subsequently confirmed:

```text
reload: ok
rendered primitives: 18 (required <= 25)
triangles: 18211 (exactly unchanged)
materials: 18 (no more than the original 18; exactly unchanged)
bounds: exact match on every min/max axis (tolerance required <= 0.001)
animations: none in source
```

## Hashes and Sizes

| Asset | Before SHA-256 | After SHA-256 | Before bytes | After bytes |
| --- | --- | --- | ---: | ---: |
| `camping-collection.glb` | `09832161E0407340152320AD731F567B9EC55AA626F18DF10133BBED203807FD` | `741178111152CCD47CFBA51EC7CC4389C9D2E4A9F838DEE67F60FBAC9AC47AD3` | 1,633,476 | 1,390,236 |
| `nature.glb` | `DEB955EA7861B98E68BB6E871B3936D9A582749C77B67B98B4C1E9BB953C2A29` | `DEB955EA7861B98E68BB6E871B3936D9A582749C77B67B98B4C1E9BB953C2A29` | unchanged | unchanged |

## Implementation Contracts

- `geometryCompatibilityKey(mesh, materialId?)` groups by material identity, index layout, and sorted attribute schema.
- `optimizeStaticScene(root, options?)` is shared by the unit test and CLI.
- Full world matrices are baked into cloned geometries before compatible geometries are merged with `mergeGeometries`.
- The emitted scene root and merged meshes have identity transforms.
- Materials are reused without altering their properties and different material identities never merge.
- The optimizer rejects animations, skeletons/skinned meshes, instancing, morph data/influences, textures, line/point or non-triangle draw modes, multi-material meshes, partial draw ranges, missing positions, interleaved/unsupported attributes, changed triangle/material counts, changed bounds, and output above 25 primitives.
- Negative-determinant transforms have their triangle winding and tangent handedness corrected after baking.
- Node polyfills for `ProgressEvent` and asynchronous `FileReader` ArrayBuffer/data-URL reads support `GLTFLoader` and `GLTFExporter` without adding a dependency.
- CLI output is written to a same-directory temporary file, reloaded and checked, then atomically renamed over the input; failures remove the temporary file.

## Verification Commands

```text
node scripts/optimizeCampingModel.test.mjs
```

Exit 0; one test script passed.

```text
node --check scripts/optimizeCampingModel.mjs
node --check scripts/optimizeCampingModel.test.mjs
```

Both exited 0.

```text
npx tsc -b --pretty false
```

Exit 0; no diagnostics.

```text
git diff --check
```

Exit 0. Git emitted only working-copy LF/CRLF conversion warnings, including warnings for pre-existing user-owned changes; no whitespace errors were reported.

## Files Changed

- `scripts/optimizeCampingModel.mjs`
- `scripts/optimizeCampingModel.test.mjs`
- `package.json`
- `public/models/camping-collection.glb`
- `.superpowers/sdd/town-performance-task-4-report.md`

No lockfile, source file, DPR setting, or nature asset was edited. Nothing was staged or committed.

## Reviewer Fix: Textured Material Guard

Reviewer feedback identified that `valueContainsTexture` returned early for a
`THREE.Material` class instance before inspecting properties such as `map`.

A focused regression test was added using a `MeshStandardMaterial` whose `map`
is a real `THREE.Texture`.

RED command:

```text
node scripts/optimizeCampingModel.test.mjs
```

RED result: exit 1 before the production guard changed.

```text
AssertionError [ERR_ASSERTION]: Missing expected exception: materials with texture properties must be rejected
```

The minimal fix explicitly scans the material's own enumerable property values,
then allows `valueContainsTexture` to recurse only through arrays and plain
objects with one shared `WeakSet`. This detects direct material texture slots and
nested plain-object/array values without traversing arbitrary Three.js class
graphs or looping through cycles.

GREEN command:

```text
node scripts/optimizeCampingModel.test.mjs
```

GREEN result: exit 0.

```text
optimizeCampingModel tests passed
```

The camping GLB was not regenerated for this reviewer fix: the source asset was
previously confirmed to contain no textures, and the change only tightens a
rejection guard.

## Concerns

- Task 4 verification is structural/contract-based. The broader rendered camping appearance regression check belongs to Task 5 and was not performed here.
