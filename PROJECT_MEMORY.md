# Project Memory: Pastel Plaza 3D Homepage

Use this file as the handoff note when starting a new chat about this project.

## Project Goal

Build a cute low-poly pastel 3D interactive homepage with Vite + React + TypeScript + Three.js through React Three Fiber. It should feel like a small game world: user controls a character, walks around a plaza, approaches objects, and presses `E` / clicks / taps to open HTML modal content.

## Style Direction

- Low-poly, cute, soft candy colors.
- Avoid grey wash. User specifically disliked the scene looking covered by grey.
- Current direction: mint sky, cream clouds, warm cream ground, candy-blue water, soft but clearer lighting.
- Keep rounded cream/off-white HTML UI.
- Keep performance reasonable: simple geometry, no physics engine, no heavy shadows.

## Main Stack

- `vite`
- `react`
- `typescript`
- `three`
- `@react-three/fiber`
- `@react-three/drei`
- `zustand`

## Important Behavior

- Do not add physics yet.
- Hotspot logic should remain simple distance checks.
- Hotspot data lives in `src/data/hotspots.ts`.
- Player controls:
  - `WASD`
  - arrow keys
  - mobile touch buttons
- Press `E` near a hotspot to open modal.
- Clicking/tapping hotspot labels also opens modal.
- Player should face the direction of movement. Cubone's source model faces `-Z`, so `CharacterModel` applies a `Math.PI` Y rotation to match the movement yaw.

## Current Main Files

- `src/components/GameCanvas.tsx`: canvas, fog/background, lighting.
- `src/components/scene/PlazaWorld.tsx`: world layout, water, grass, trees, stalls, scenic objects.
- `src/components/scene/Player.tsx`: movement, facing direction, hotspot proximity.
- `src/components/scene/models/LowPolyModel.tsx`: reusable `useGLTF` loader, material softening, fallback boundary.
- `src/components/scene/models/WorldModels.tsx`: modular world model components and transform comments.
- `src/components/scene/models/CharacterModel.tsx`: Cubone player model.
- `src/data/hotspots.ts`: hotspot positions/radius/modal data.
- `src/store/gameStore.ts`: Zustand state.
- `ASSET_CREDITS.md`: asset credits and source paths.

## Current Assets In `public/models`

Main local runtime assets:

- `cubone.glb`: copied from `D:\Coding\LowPolyModels\MainCharacter\Cubone.glb`
- `camping-collection.glb`: copied from `D:\Coding\LowPolyModels\Camping Asset Collection\Camping Asset Collection.glb`
- `campfire.glb`: copied from `D:\Coding\LowPolyModels\OTherMixedAssets\Campfire.glb`
- `park-info-board.glb`: copied from `D:\Coding\LowPolyModels\OTherMixedAssets\Park Info Board.glb`
- `nature.glb`: copied from `D:\Coding\LowPolyModels\OTherMixedAssets\Nature.glb`
- `windmill.glb`: copied from Kenney Fantasy Town GLB format.
- `watermill.glb`: copied from Kenney Fantasy Town GLB format.
- `stall-basic.glb`, `stall-red.glb`, `stall-green.glb`, `stall-bench.glb`: copied from Kenney Fantasy Town GLB format.
- `fountain.glb`, `collab-shop.glb`, `tree-pine.glb`: copied from Kenney Fantasy Town GLB format.
- `tent.glb`: generated locally from simple low-poly primitives because no matching circus tent GLB was found.
- `cat-player.glb`: older generated placeholder, no longer primary player after Cubone was added.
- `Textures/colormap.png`: required by Kenney GLBs.

## Asset Decisions

- `Nature.glb` was measured at roughly `4.8 x 4.2`; it is now scaled up and pushed farther out as a larger walk-through map-area island, sunk lower so it does not hide the player as much.
- Camping collection is scaled up into a walk-around scenic corner instead of a tiny background prop.
- Some GLBs have local origins above/below their visible base. `LowPolyModel` has an opt-in `alignBottomToGround` prop for world models like Nature, Camping, Windmill, and Watermill.
- `windmill.glb` is mostly a blade assembly. `WindmillModel` adds a simple low-poly body and mounts the GLB higher so it reads as a complete background structure.
- Park Info Board replaced the previous gallery-frame model because the gallery model looked weird.
- Cubone is the current main character.

## Current Visual Layout Notes

- Central circus tent remains the main landmark.
- Fountain/About area sits to the left.
- Collab shop and extra stalls sit to the right.
- Park Info Board is used for the Gallery hotspot.
- Camping/nature/campfire area is scenic dressing.
- Windmill/watermill/water features make the map feel bigger and more alive.
- More trees and grass were added because the map felt too empty.

## Testing Notes

Run:

```bash
npm run build
npm run dev -- --port 5173
```

Open:

```text
http://127.0.0.1:5173
```

Manual QA:

- Move with arrows and `WASD`.
- Check left/right facing direction.
- Approach hotspot labels and press `E`.
- Click/tap labels.
- Check mobile viewport: touch controls should show.

Known build note:

- Vite reports a large chunk warning because Three.js/R3F bundles are large. This is expected for now.
