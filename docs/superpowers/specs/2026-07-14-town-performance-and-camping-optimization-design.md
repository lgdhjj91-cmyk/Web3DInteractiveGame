# Town Performance and Camping Optimization Design

## Goal

Remove the repeatable pickup/hover stalls and reduce steady town rendering overhead without lowering DPR, changing the nature model, or altering the game's visual character.

## Confirmed Causes

- Coins, hidden stars, and interactive hover feedback add and remove `pointLight` objects at runtime. Each light-count change invalidates Three.js lighting programs and recompiles shaders across the town's materials.
- Player movement publishes a new Zustand state object every rendered frame. Closed or hidden editor controls that subscribe to player position rerender unnecessarily.
- The player loop resolves hotspot and visit-area arrays every frame even though their inputs change only when the active scene or authored layout changes.
- Drei `Html` labels remain mounted for distant hotspots, stars, and animals.
- `preserveDrawingBuffer: true` keeps the WebGL drawing buffer available permanently even though it is needed only during photo capture.
- `camping-collection.glb` is static but contains 263 primitives using only 18 materials. Its mesh fragmentation creates far more draw calls than its approximately 18,000 triangles require.

## Scope and Constraints

- Keep `dpr={[1, 1.75]}` unchanged.
- Do not edit, recompress, merge, replace, or otherwise modify `public/models/nature.glb`.
- Preserve collectible appearance using emissive/basic materials, rings, transparent shells, and scale animation instead of dynamic lights.
- Preserve photo-mode image dimensions and frame decorations.
- Preserve player movement, collection radii, quest progress, editor placement behavior, scene transitions, and admin layout behavior.
- Optimize only `public/models/camping-collection.glb` among existing world model assets.
- Do not add a runtime asset-optimization dependency to the application bundle.

## Runtime Lighting Design

`DailyCoins`, `HiddenStars`, and `InteractiveObjectWrapper` will no longer mount point lights. Coins retain their ring, transparent sphere, and model materials. Stars retain their emissive material and ring. Interactive objects retain the existing damped scale response. These effects do not change the renderer's light count, so collection and hover state changes cannot trigger town-wide lighting-shader recompilation.

## Photo Capture Design

The main Canvas will use the default non-preserved drawing buffer. A small capture bridge inside the React Three Fiber tree will register a synchronous one-frame renderer. When the user selects **Take photo**, the UI will request that render immediately before `captureScreenshot` copies the WebGL canvas into its 2D output canvas. The copy occurs synchronously before PNG encoding begins, keeping photo output available without paying the preserved-buffer cost during ordinary play.

The bridge will have a focused module interface so capture code does not depend on global window properties:

- `registerGameFrameRenderer(render: () => void): () => void`
- `renderGameFrameForCapture(): boolean`

## Player Position and Spatial Cache Design

A mutable runtime player-position snapshot will serve frame-loop consumers without notifying React or Zustand subscribers. The player updates the existing tuple in place. Coins and stars read it for proximity checks, while editor actions read it only when the user clicks an add/place command. Zustand may retain its existing position field for compatibility and scene-transition state, but ordinary movement will not call its setter every frame.

`Player` will subscribe to the stable layout-override object and memoize:

- `getHotspotsForScene(activeScene, overrides)`
- town visit areas derived from the same overrides

The frame loop will iterate these cached arrays. They are recomputed only when the scene or layout overrides change.

## Nearby HTML Label Design

- Hotspot marker HTML is mounted only for the currently near hotspot.
- Animal speech-button HTML is mounted only while its animal is the current nearby hotspot.
- Hidden stars track a simple near/far threshold and mount the `Star` HTML label only nearby.
- Marker geometry and gameplay proximity checks remain active at all distances.
- Non-label HTML, such as the mailbox unread indicator and photo/editor UI, is outside this optimization.

## Camping Asset Optimization

The camping GLB has no skins, animations, images, or textures. Its 263 primitives reference 18 reusable materials, making offline material-compatible joining appropriate.

The optimization process will:

1. Copy the original GLB to a temporary location outside the repository.
2. Use an offline glTF optimizer to flatten static transforms, join compatible primitives by material and attribute layout, deduplicate accessors, and prune unused objects.
3. Avoid lossy geometry simplification unless joining alone cannot meet the draw-call target.
4. Write the optimized result back to the existing `public/models/camping-collection.glb` path so application code and authored layout remain unchanged.
5. Compare pre/post triangle count, material count, bounding box, scene transform, and rendered appearance.

The target is no more than 25 camping primitives without a material, placement, silhouette, or visible color regression. If a tool cannot preserve those constraints, the original asset will remain in place and the asset portion will be reported as blocked rather than shipping an unsafe conversion.

## Tests and Verification

Automated regression tests will cover:

- mutable player-position snapshots without Zustand publication;
- capture-renderer registration, invocation, and cleanup;
- nearby-label threshold behavior;
- source contracts preventing dynamic collectible/hover point lights and permanent drawing-buffer preservation;
- camping GLB contracts: static scene, material limit, primitive target, nonzero geometry, and expected spatial bounds.

Verification will include:

- observing each new regression test fail before implementation and pass afterward;
- running all existing Node test files;
- running `npm run build`;
- rendered checks for town loading, movement, coin collection, hidden-star collection, hover/near feedback, and photo capture;
- frame-gap and long-task measurement around collection;
- before/after camping screenshots at the same viewport and camera state.

## Success Criteria

- Collecting coins or hidden stars and entering/leaving interactive hover states does not trigger lighting-shader recompilation caused by changing point-light counts.
- Player movement does not publish Zustand position updates per frame.
- Hotspot and visit-area resolution does not allocate new arrays per frame.
- Distant hotspot, animal, and star labels are not mounted.
- Photo capture still produces a nonblank image with the chosen frame.
- The camping model uses at most 25 primitives and remains visually and spatially equivalent.
- DPR and `nature.glb` remain byte-for-byte unchanged.
