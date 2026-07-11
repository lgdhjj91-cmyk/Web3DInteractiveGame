# World Motion, Night Mode, and Daily Game Design

## Goal

Make the town feel alive through reusable animated build assets, barn-centered animal movement, rotating mills, flowing water, drifting clouds, selectable day/evening/night lighting, and a once-daily Tic-Tac-Toe coin challenge.

## Scope

This is one combined delivery with three internal modules:

1. World motion and placeable animated assets.
2. Day, evening, night, and placeable lighting.
3. Daily Tic-Tac-Toe bot and reward.

The modules share existing Zustand persistence, the asset registry, Build mode transforms, and the React Three Fiber render loop. They remain independently testable even though they ship together.

## Barn-Centered Animals

The four animal home points will be derived from the current resolved `camp-barn` transform instead of distant fixed coordinates. Each animal gets a stable offset around the barn so they do not stack. Their target selection and radius clamp remain deterministic pure logic; only the shared home origin changes. A smaller roaming radius keeps them visually associated with the barn while retaining idle waits and movement.

Animal hotspot labels and interaction distance continue to follow each moving animal.

## New Build Assets

Copy these local GLBs into the project:

- `D:/Development/3DModels/Waterfall.glb` to `public/models/waterfall.glb`
- `D:/Development/3DModels/Pond.glb` to `public/models/pond.glb`
- `D:/Development/3DModels/Canal.glb` to `public/models/canal.glb`

Register Waterfall, Pond, and Canal as normal placeable assets. Add scripted custom assets for Animated Smoke, River Flow, and Lightbulb. All six appear in Build mode and support multiple instances, move, rotate, scale, duplicate, delete, persistence, and Reset Layout behavior. Adding these assets does not alter the current 23-object authored default layout.

Waterfall, Pond, and Canal render their source geometry. Water surfaces receive subtle textureless material motion where the model structure allows; River Flow guarantees a reusable animated low-poly water strip even if a source model has no separately identifiable water mesh.

Animated Smoke uses a small set of translucent low-poly puffs that rise, expand, fade, and loop at staggered phases. Each instance has bounded particle count and no physics.

## Windmill and Watermill Rotation

Windmill and watermill models get dedicated animated renderers. At load time, model nodes are inspected for likely blade/wheel names and geometry placement. The chosen rotating sub-tree is cloned and rotated with `useFrame`; the building/base stays fixed. If the GLB does not expose a usable sub-tree, the existing custom/fallback blade or wheel assembly rotates instead. The entire mill must never rotate as a fallback.

Rotation pauses only when the component is unmounted. It remains active in Walk and Build modes.

## Clouds and Water Motion

Each cloud group receives a start position, slow speed, and bounded horizontal travel range. Movement loops smoothly with no sudden visible teleport inside the main camera area.

Existing decorative water and the new River Flow use subtle time-based movement. Animation changes material offsets, opacity, or vertex/mesh phase without introducing large geometry or a physics engine.

## Day, Evening, and Night

Add a compact environment mode control with Day, Evening, and Night choices. The selected mode persists locally.

The active mode controls:

- canvas background and fog color;
- ambient, hemisphere, directional, and room/town point-light intensity/color;
- a low-cost sky tint and evening/night atmosphere;
- whether placeable Lightbulb point lights emit illumination.

Day remains close to the current visual treatment. Evening uses a warm sunset palette. Night uses a dark blue palette with enough ambient fill to navigate. Lightbulb geometry remains visible in all modes, but its point light is disabled during Day and enabled during Evening/Night. Each bulb has a bounded intensity and distance so multiple instances remain practical.

## Daily Tic-Tac-Toe

The player is X and always moves first. After each valid player move, a simple bot plays O after a short UI delay. Bot priority is:

1. take an immediate winning move;
2. block the player's immediate winning move;
3. take center;
4. take the first available corner;
5. take the first available cell.

One completed attempt is allowed per local calendar date. A win, loss, or draw consumes the attempt. Closing the modal mid-game does not consume it, and the in-progress board may restart until a terminal result occurs. Winning awards exactly 2 coins once and shows `You win 2 coins!`. A loss shows `Bot wins. Try again tomorrow!`; a draw shows `Draw. Try again tomorrow!`. After completion that date, reopening the game shows the recorded result and disables new moves. Date rollover unlocks a fresh attempt.

The daily result and awarded flag persist in the existing quest/game persistence layer or a focused versioned store. Reward logic is idempotent so reloads cannot award twice.

## Performance and Error Handling

Animations use `useFrame`, refs, and small fixed geometry counts; they do not write React state every frame. GLB loading uses the existing fallback boundary. Missing or unusually structured mill nodes use animated fallback assemblies. Missing local storage falls back to Day mode and an unplayed daily challenge.

No new runtime dependency is required.

## Validation

Automated tests will cover barn-derived homes, bot decisions, daily attempt/reward idempotency, environment persistence, build-asset registration, and pure animation phase/range helpers. Existing tests and the production build must pass.

Rendered QA will verify:

- animals roam around the resolved barn location;
- Waterfall, Pond, Canal, Smoke, River Flow, and Lightbulb can be added and transformed;
- mill subparts rotate without rotating the buildings;
- smoke rises, water moves, and clouds drift;
- Day/Evening/Night visibly change the environment;
- bulbs illuminate only during Evening/Night;
- a Tic-Tac-Toe terminal result locks the date and a player win adds exactly 2 coins.

## Non-goals

This change does not add physics, multiplayer games, minimax AI, weather simulation, real-time clock automation, shadows for every light, a general particle engine, or skeletal animation authoring for arbitrary imported assets.
