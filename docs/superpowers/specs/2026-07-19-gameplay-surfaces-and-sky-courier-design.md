# Gameplay Surfaces and Sky Courier Design

## Goal

Let the player collide with authored town models, walk up stairs, jump onto standable props, and enter a lightweight hot-air-balloon coin game from the raised balloon platform.

## Chosen approach

Use simple gameplay volumes attached to editor scene objects. This avoids a physics engine, triangle colliders, and mesh raycasts. A volume follows its object's position and Y rotation, but uses explicit world-unit dimensions so it remains predictable even for imported models with unusual source scales.

The three volume modes are:

- `block`: an obstacle such as a house; it rejects horizontal movement while the player's feet are below its top.
- `platform`: a solid obstacle with a landable top; the player must jump high enough to enter above the top and can then stand on it.
- `ramp`: a walkable inclined surface; the low edge can be entered from the ground and the player follows its interpolated height.

Each volume stores width, depth, height, local X/Y/Z offsets, and a ramp direction. The admin panel exposes these values and a suggested preset. The selected object renders a translucent preview, while normal play renders no collider geometry.

## Runtime movement

Collision math stays in a pure `gameplaySurfaces` module. The player movement function receives the resolved volumes, tests the proposed horizontal position against rotated local boxes, and selects the highest valid supporting height. Platform tops catch a descending player; ramps snap a grounded player to their interpolated surface. Blocked axes fall back independently so the player slides along walls instead of sticking.

Only scene objects with a collider participate. Suggested defaults cover buildings, rocks, stairs, and the raised balloon platform. Explicit metadata overrides the suggestion, including `none`, so admins can disable any automatic behavior.

## Admin experience

When an editor object is selected, the panel shows a `Walk collision` section with mode, size, offset, ramp direction, and `Use suggested` / `Remove` actions. Changes persist in the existing scene-object metadata and are included in layout exports and duplication. A transparent preview appears on the selected model only while admin editing is active.

## Sky Courier game

The existing blue hot-air balloon becomes a vertically constrained hotspot resolved from the current placed-object transform. The hotspot can only be activated near the raised platform, not from the ground below it.

The modal game is a short side-scrolling flight:

- Hold `Space`, pointer, or touch to heat and rise; release to descend.
- Pass through cloud-ring openings and collect coins.
- Touching a ring or the top/bottom boundary ends the attempt.
- Reaching the finish awards the collected course reward once per local day; replays remain available without duplicate daily rewards.

Game physics, collision, and daily reward eligibility are pure tested functions. React owns input and animation-frame orchestration. Generated transparent WebP art supplies the balloon, gate, coin, and finish while UI text and controls stay code-native.

## Performance and accessibility

No dependency is added. Collision checks are small numeric loops over active volumes, sprite assets are WebP, and transient game physics live in refs to avoid 60 React store updates per second. The game supports keyboard, mouse, and touch, uses real buttons, exposes status text, and reduces decorative animation when `prefers-reduced-motion` is enabled.

## Verification

Pure unit tests cover rotated volume coordinates, wall blocking, ramp height, platform landing, vertical hotspot gating, deterministic game progress/collisions, and once-daily rewards. Final verification runs the complete Node test suite, TypeScript/Vite build, and an in-browser interaction pass for admin collider editing and the balloon modal at desktop and mobile sizes.
