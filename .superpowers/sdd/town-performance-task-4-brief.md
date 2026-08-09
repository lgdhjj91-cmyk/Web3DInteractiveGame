# Town Performance Task 4 Brief: Camping GLB Static Merge

## Goal

Reduce `public/models/camping-collection.glb` from 263 rendered primitives to at most 25 by baking static mesh transforms and merging only compatible geometry. Preserve its visible materials, placement, triangle count, and bounds. Do not touch `public/models/nature.glb`.

## Files

- Create `scripts/optimizeCampingModel.mjs`
- Create `scripts/optimizeCampingModel.test.mjs`
- Modify `package.json`
- Modify `public/models/camping-collection.glb`

## Required TDD sequence

1. First create a failing unit test importing the not-yet-existing optimizer.
2. Test two box meshes with one shared material and distinct transforms: they must share one compatibility group, have transforms baked, and merge to one geometry with the combined triangle count.
3. Add a third mesh with a different material: it must remain in a separate group.
4. Record the failing command/output before creating production code.
5. Implement the smallest reusable optimizer API and make the test pass.

## Implementation contract

- Export a deterministic `geometryCompatibilityKey(mesh, materialId?)` or equivalent public grouping helper used by the tests.
- Export a reusable static-scene optimization function used by the CLI and tests.
- Load GLB with the project's existing Three.js `GLTFLoader`.
- Update world matrices, clone each compatible mesh geometry, and bake the full world transform.
- Group by material identity and by compatible index/attribute schema. Never merge different materials.
- Merge compatible geometries with Three.js `BufferGeometryUtils.mergeGeometries`.
- Preserve material properties and emit an identity-root scene through `GLTFExporter` as binary GLB.
- Do not add an application runtime dependency.
- Add package script: `"optimize:camping": "node scripts/optimizeCampingModel.mjs public/models/camping-collection.glb"`.

## Hard rejection guards

The optimizer must refuse rather than silently damage content when it finds:

- skinned meshes or skeletons;
- morph targets or morph influences;
- animations;
- textures in material properties;
- non-triangle draw modes;
- unsupported interleaved or incompatible buffer layouts;
- output above 25 rendered primitives;
- changed triangle count;
- changed material count unexpectedly;
- bounds differing by more than `0.001` on any min/max axis.

The CLI must write atomically (temporary output then replace only after successful validation) so the source model is not corrupted on failure.

## Required metrics and verification

- Print before/after rendered primitives, triangles, materials, and bounds.
- Run `node scripts/optimizeCampingModel.test.mjs` and record RED then GREEN.
- Run `npm run optimize:camping`.
- Verify the optimized camping GLB reloads successfully and has at most 25 rendered primitives, exactly the original triangle count, no more than the original 18 materials, and equivalent bounds within `0.001`.
- Verify `public/models/nature.glb` still has SHA-256 `DEB955EA7861B98E68BB6E871B3936D9A582749C77B67B98B4C1E9BB953C2A29`.
- Run `npx tsc -b --pretty false` and `git diff --check`.

## Worktree rules

- Preserve all existing user-owned and Tasks 1-3 changes.
- Do not edit nature assets or DPR settings.
- Do not commit or stage files. The primary agent owns integration.
- Write a report to `.superpowers/sdd/town-performance-task-4-report.md` containing TDD evidence, exact metrics, hashes, commands, results, files changed, and concerns.
